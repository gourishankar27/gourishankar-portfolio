import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { z } from "zod";
import type { Store } from "../db";
import { child, hash, json } from "../paths";
import {
  type Manifest,
  getManifest,
  location,
  copyExact,
  index,
  privateMarkers,
} from "./package";
import {
  type Grant,
  assertDestination,
  deploymentHost,
  permission,
} from "./targets";
import { startListener, processEnv, running, localPort } from "./runtime";
import {
  readURL,
  verifyOutput,
  authenticatedBrowser,
  reviewPaths,
  protection,
} from "./probes";
export type Deployment = { id: string; url: string; ready: boolean };
export type Provider = {
  inspect: (m: Manifest) => Promise<void>;
  upload: (m: Manifest, job: string) => Promise<Deployment>;
  find: (m: Manifest, job: string) => Promise<Deployment | undefined>;
  verify: (m: Manifest, d: Deployment) => Promise<number>;
};
// The owner excluded the previously connected account. Avoid embedding its identifiers in source.
const excluded = new Set([
  "aba275666e98e64837c63e8a4093170e1244ea141034e88fb4a01bb04e56d4b8",
  "995e7d5a089c194c6ec0cae938ea362dded89c285f95673896c1944ca3c8884d",
  "7a32b0dd99cd719e028bb89395dd07ffcb5279285f64bc059cf07fa988e2c79d",
]);
export function independent(g: Grant) {
  if ([g.team, g.scope, g.account].some((v) => excluded.has(hash(v))))
    throw Error(
      "This account is excluded by the owner. Use a separate CLI profile.",
    );
}
export function simulate(db: Store): Provider {
  const portFor = (m: Manifest) =>
    m.target.environment === "local" ? localPort : 3500 + m.version;
  async function inspect(m: Manifest) {
    if (
      m.target.provider !== "simulation" ||
      m.target.team !== "local-only" ||
      m.target.project !== "rehearsal" ||
      portFor(m) > 5999
    )
      throw Error("Invalid simulation");
  }
  async function find(m: Manifest) {
    const port = portFor(m),
      receipt = running(db, port);
    if (!receipt || receipt.id !== m.id) return;
    try {
      const r = await readURL(
        "http://127.0.0.1:" + port,
        receipt.control,
      )("/release-id.txt");
      if (r.code === 200 && r.bytes.toString() === m.id)
        return {
          id: "local-" + m.id,
          url: "http://localhost:" + port,
          ready: true,
        };
    } catch {
      return;
    }
  }
  return {
    inspect,
    find,
    async upload(m) {
      await inspect(m);
      await startListener(db, m.id, portFor(m), m.target.environment);
      const d = await find(m);
      if (!d) throw Error("No response from local rehearsal");
      return d;
    },
    async verify(m, d) {
      const row = running(db, portFor(m));
      if (
        !row ||
        d.id !== "local-" + m.id ||
        row.id !== m.id ||
        d.url !== "http://localhost:" + row.port
      )
        throw Error("Restart this local deployment before verifying");
      const url = "http://127.0.0.1:" + row.port;
      if (m.target.environment === "review")
        await protection(readURL(url), reviewPaths(m));
      return verifyOutput(db, m, readURL(url, row.control));
    },
  };
}
export const cliVersion = "69.10.0";
export async function cli(
  db: Store,
  args: string[],
  cwd: string,
  scope?: string,
  timeout = 30000,
): Promise<unknown> {
  const tools = child(db.dir, "tools"),
    profile = child(db.dir, "hosting-profile");
  const entry = child(tools, "node_modules/vercel/dist/vc.js");
  if (
    !existsSync(entry) ||
    json(child(tools, "node_modules/vercel/package.json")).version !==
      cliVersion
  )
    throw Error("Install the pinned CLI first.");
  if (!existsSync(child(profile, "auth.json")))
    throw Error("Sign in with the separate Phase 4 CLI profile first.");
  if (existsSync(join(cwd, ".vercel"))) throw Error("Unexpected project link");
  return new Promise((done, reject) => {
    // Never use a shell, inherited Vercel variables or browser-supplied arguments.
    const childProcess = spawn(
      process.execPath,
      [
        entry,
        ...args,
        "--global-config",
        profile,
        ...(scope ? ["--scope", scope] : []),
      ],
      {
        cwd,
        env: processEnv(),
        windowsHide: true,
        timeout,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let output = "";
    childProcess.stderr.resume();
    childProcess.stdout.on("data", (d) => {
      output += d;
      if (output.length > 5000000) childProcess.kill();
    });
    childProcess.on("error", () =>
      reject(Error("Provider unavailable. Check the pinned installation.")),
    );
    childProcess.on("close", (code) => {
      if (code !== 0)
        return reject(
          Error(
            "CLI request interrupted or rejected. Check sign-in, then reconcile before retrying.",
          ),
        );
      try {
        done(JSON.parse(output));
      } catch {
        reject(Error("Invalid provider response. Reconcile before retrying."));
      }
    });
  });
}
const state = z.object({
  uid: z.string().regex(/^dpl_[\w-]+$/),
  projectId: z.string(),
  url: z.string(),
  target: z.string().nullish(),
  readyState: z.string().optional(),
  state: z.string().optional(),
  meta: z.record(z.string(), z.unknown()),
});
export function readDeployment(
  value: unknown,
  g: Grant,
  m: Manifest,
  request: string,
) {
  const d = state.parse(value);
  if (
    d.projectId !== g.project ||
    d.meta.studioJob !== request ||
    d.meta.studioRelease !== m.id ||
    (d.target !== (g.environment === "review" ? null : "production") &&
      !(
        g.environment === "review" &&
        (d.target === "preview" || d.target === undefined)
      ))
  )
    throw Error("Invalid deployment identity");
  const phase = d.readyState ?? d.state;
  if (
    !phase ||
    !["READY", "QUEUED", "INITIALIZING", "BUILDING", "PENDING"].includes(phase)
  )
    throw Error("Provider build failed");
  return {
    id: d.uid,
    url: deploymentHost(m.target, d.url, g.scope),
    ready: phase === "READY",
  };
}
export function vercel(db: Store, g: Grant): Provider {
  if (process.env.STUDIO_OFFLINE === "1")
    throw Error("External publishing is disabled");
  independent(g);
  const working = child(db.dir, "inspection");
  mkdirSync(working, { recursive: true });
  const get = async (path: string) =>
    cli(
      db,
      [
        "api",
        path + (path.includes("?") ? "&" : "?") + "teamId=" + g.team,
        "--method",
        "GET",
        "--raw",
      ],
      working,
      g.scope,
    );
  async function inspect(m: Manifest) {
    if (JSON.stringify(permission(db, g.environment)) !== JSON.stringify(g))
      throw Error("Authorization changed");
    const user = z
      .object({
        username: z.string(),
        team: z.object({ id: z.string(), slug: z.string() }),
        plan: z.string(),
      })
      .parse(await cli(db, ["whoami", "--json"], working, g.scope));
    if (
      user.team.id !== g.team ||
      user.team.slug !== g.scope ||
      user.username !== g.account ||
      user.plan !== "hobby"
    )
      throw Error("Incorrect account or plan");
    const project = z
      .object({
        id: z.string(),
        accountId: z.string(),
        name: z.string(),
        link: z.unknown().optional(),
        framework: z.string().nullable(),
        ssoProtection: z.object({ deploymentType: z.string() }),
        passwordProtection: z.unknown().optional(),
        env: z.array(z.unknown()).optional(),
        buildCommand: z.string().nullish(),
        installCommand: z.string().nullish(),
        rootDirectory: z.string().nullish(),
        targets: z.record(z.string(), z.unknown()).optional(),
      })
      .parse(await get("/v9/projects/" + g.project));
    const domains = z
      .object({
        domains: z.array(
          z.object({
            name: z.string(),
            verified: z.boolean(),
            redirect: z.string().nullish(),
          }),
        ),
        pagination: z.object({ next: z.unknown() }).optional(),
      })
      .parse(await get("/v9/projects/" + g.project + "/domains"));
    const placeholder = z
      .object({
        id: z.string(),
        projectId: z.string(),
        readyState: z.string(),
        target: z.string(),
      })
      .parse(await get("/v13/deployments/" + g.placeholder));
    const billing = z
      .object({
        plan: z.literal("hobby"),
        allowances: z.array(
          z.object({
            name: z.string(),
            used: z.number(),
            limit: z.number(),
            unit: z.string(),
            overage: z.string(),
          }),
        ),
      })
      .parse(await cli(db, ["billing", "usage", "--json"], working, g.scope));
    const limits = db.setting("limits");
    const checked = assertDestination(
      m.target,
      {
        provider: "vercel",
        id: project.id,
        name: project.name,
        owner: project.accountId,
        git: Boolean(project.link),
        protection: project.ssoProtection.deploymentType,
        unsafe: Boolean(
          project.framework !== "nextjs" ||
          project.passwordProtection ||
          project.env?.length ||
          project.buildCommand ||
          project.installCommand ||
          project.rootDirectory ||
          domains.pagination?.next ||
          domains.domains.some((x) => !x.verified || x.redirect),
        ),
        placeholderReady:
          placeholder.projectId === g.project &&
          placeholder.id === g.placeholder &&
          placeholder.readyState === "READY" &&
          placeholder.target === "production",
        domains: domains.domains.map((d) => d.name),
        team: user.team.id,
        scope: user.team.slug,
        account: user.username,
        plan: user.plan,
        quota: billing.allowances,
      },
      g,
      m.digest,
      limits?.warn,
      limits?.critical,
    );
    db.put("providerQuota", {
      at: new Date().toISOString(),
      rows: billing.allowances,
      warning: checked.warning,
      team: g.team,
    });
    if (checked.warning)
      throw Error(
        "Shared quota warning reached. Review capacity before any deployment.",
      );
    if (g.environment === "review")
      await protection(readURL("https://" + g.host), [
        "/",
        "/release-id.txt",
        "/api/og",
      ]);
  }
  async function find(m: Manifest, job: string) {
    const request = z.uuid().parse(job);
    const list = z
      .object({ deployments: z.array(z.unknown()) })
      .parse(
        await get(
          "/v6/deployments?projectId=" +
            g.project +
            "&limit=10&meta-studioJob=" +
            request,
        ),
      );
    const matches = list.deployments.filter(
      (x) =>
        z
          .object({ meta: z.object({ studioJob: z.literal(request) }) })
          .safeParse(x).success,
    );
    if (matches.length > 1) throw Error("Ambiguous deployment history");
    return matches.length
      ? readDeployment(matches[0], g, m, request)
      : undefined;
  }
  return {
    inspect,
    find,
    async upload(m, job) {
      const request = z.uuid().parse(job);
      const previous = await find(m, request);
      if (previous) return previous;
      const parent = mkdtempSync(child(db.dir, "transfer-")),
        dir = child(parent, "source");
      copyExact(child(location(db, m.id), "upload"), dir, m.upload);
      if (
        hash(JSON.stringify(index(dir, privateMarkers(db.all())))) !==
        hash(JSON.stringify(m.upload))
      )
        throw Error("Transfer digest differs");
      const args = [
        "deploy",
        "--project",
        g.project,
        "--no-wait",
        "--json",
        "--meta",
        "studioRelease=" + m.id,
        "--meta",
        "studioJob=" + request,
      ];
      if (g.environment === "beta" && g.betaDigest === m.digest)
        args.push("--prod");
      await cli(db, args, dir, g.scope, 180000);
      for (let i = 0; i < 6; i++) {
        const d = await find(m, request);
        if (d) return d;
        await delay(2500);
      }
      throw Error("Awaiting provider reconciliation");
    },
    async verify(m, d) {
      if (!d.ready || !d.url.startsWith("https://"))
        throw Error("Deployment is pending");
      const url = deploymentHost(m.target, new URL(d.url).hostname, g.scope);
      if (url !== d.url) throw Error("Unexpected host");
      if (g.environment === "review") {
        for (const origin of [url, "https://" + g.host])
          await protection(readURL(origin), reviewPaths(m));
        return authenticatedBrowser(db, url, m);
      }
      await protection(readURL(url), reviewPaths(m));
      return verifyOutput(db, m, readURL("https://" + g.host), false);
    },
  };
}
export function provider(db: Store, m: Manifest): Provider {
  if (m.target.provider === "simulation") return simulate(db);
  const g = permission(db, m.target.environment);
  if (!g) throw Error("External publishing is disabled");
  if (m.target.environment === "beta") {
    if (g.permission !== "public-beta" || g.betaDigest !== m.digest)
      throw Error(
        "A separate decision for this exact public beta is required.",
      );
    const review = permission(db, "review");
    if (!review || review.project === g.project || review.host === g.host)
      throw Error("A separate verified private project is required.");
    const verified = db.db
      .prepare(
        "SELECT release FROM jobs JOIN channels ON jobs.id=channels.job WHERE channels.target=? AND jobs.verified IS NOT NULL",
      )
      .get(["vercel", "review", review.team, review.project].join("/"));
    if (!verified)
      throw Error("Verify the private release before publishing a beta.");
    const prior = getManifest(db, String(verified.release));
    if (
      prior.target.host !== review.host ||
      prior.revision !== m.revision ||
      prior.commit !== m.commit
    )
      throw Error("Review the changed content and source privately first.");
  }
  return vercel(db, g);
}
