import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { z } from "zod";
import { child, json } from "../paths";
import type { Store } from "../db";
import { type Destination, type Target, simulation } from "./package";
export const pin = z.strictObject({
  provider: z.literal("vercel"),
  environment: z.enum(["review", "beta"]),
  team: z.string().regex(/^team_[a-zA-Z0-9]{10,64}$/),
  project: z.string().regex(/^prj_[a-zA-Z0-9]{10,64}$/),
  name: z
    .string()
    .regex(/^g-shankar-night-sky-(review|beta)(-[a-z0-9]{1,10})?$/),
  host: z
    .string()
    .regex(/^g-shankar-night-sky-(review|beta)(-[a-z0-9-]+)?\.vercel\.app$/),
  account: z.string().regex(/^[a-z0-9-]+$/),
  scope: z.string().regex(/^[a-z0-9-]+$/),
  placeholder: z.string().regex(/^dpl_[a-zA-Z0-9]+$/),
  permission: z.enum(["protected-review", "prepare-beta", "public-beta"]),
  protectedProbe: z.literal(true),
  personalUse: z.literal(true),
  sharedQuota: z.literal(true),
  previousReviewed: z.literal(true),
  betaDigest: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
});
export type Grant = z.infer<typeof pin>;
export function permission(db: Store, env: Destination): Grant | undefined {
  if (
    env === "local" ||
    (process.env.STUDIO_OFFLINE === "1" &&
      db.dir === resolve(process.env.STUDIO_HOME || "."))
  )
    return;
  const file = child(db.dir, env + "-grant.json");
  if (!existsSync(file)) return;
  const g = pin.parse(json(file));
  if (
    g.environment !== env ||
    !g.name.startsWith("g-shankar-night-sky-" + env) ||
    (!g.host.startsWith(g.name + ".") && !g.host.startsWith(g.name + "-"))
  )
    throw Error("Grant is for another destination");
  if (
    (env === "review" &&
      (g.permission !== "protected-review" || g.betaDigest)) ||
    (env === "beta" &&
      g.permission !== (g.betaDigest ? "public-beta" : "prepare-beta"))
  )
    throw Error("Separate review and beta authorizations");
  return g;
}
export function target(db: Store, env: Destination, simulate: boolean): Target {
  if (simulate || env === "local") return simulation(env);
  const g = permission(db, env);
  if (!g)
    throw Error(
      "Awaiting explicit authorization and verified target configuration",
    );
  return {
    environment: env,
    provider: "vercel",
    project: g.project,
    team: g.team,
    host: g.host,
    name: g.name,
  };
}
export type Quota = {
  name: string;
  used: number;
  limit: number;
  unit: string;
  overage: string;
};
export type Facts = {
  account: string;
  plan: string;
  scope: string;
  team: string;
  id: string;
  owner: string;
  name: string;
  git: boolean;
  protection: string;
  domains: string[];
  unsafe: boolean;
  quota: Quota[];
  placeholderReady: boolean;
  provider: "vercel" | "simulation";
};
export function assertDestination(
  t: Target,
  f: Facts,
  g: Grant | undefined,
  digest: string,
  warn = 70,
  critical = 90,
) {
  if (t.provider !== "vercel" || f.provider !== t.provider || !g)
    throw Error("Provider authorization required");
  if (
    t.environment === "local" ||
    !g.name.startsWith("g-shankar-night-sky-" + t.environment) ||
    g.environment !== t.environment ||
    f.team !== g.team ||
    t.team !== g.team ||
    f.scope !== g.scope ||
    f.account !== g.account ||
    f.owner !== g.team
  )
    throw Error("Unapproved account or environment");
  if (
    g.project !== t.project ||
    f.id !== g.project ||
    g.name !== t.name ||
    f.name !== t.name ||
    t.name === "gourishankar-portfolio" ||
    t.host !== g.host
  )
    throw Error("Project identity mismatch");
  if (f.git || f.unsafe || !f.placeholderReady)
    throw Error("Linked project or unsafe initial state");
  if (!f.domains.includes(t.host) || f.domains.some((a) => a !== t.host))
    throw Error("Custom, wildcard or unexpected domain");
  if (
    t.environment === "review"
      ? g.permission !== "protected-review" || f.protection !== "all"
      : g.permission !== "public-beta" ||
        f.protection !== "all_except_custom_domains" ||
        g.betaDigest !== digest
  )
    throw Error("Protection or beta authorization mismatch");
  if (
    f.plan !== "hobby" ||
    ![
      "CDN Requests",
      "Fast Data Transfer",
      "Active CPU",
      "Function Invocations",
      "Fast Origin Transfer",
      "Provisioned Memory",
    ].every((k) => f.quota.some((q) => q.name === k))
  )
    throw Error("Unknown free capacity");
  const max = Math.max(
    ...f.quota.map((q) =>
      q.limit > 0 && q.used >= 0 && q.overage === "blocked"
        ? (100 * q.used) / q.limit
        : Infinity,
    ),
  );
  if (!Number.isFinite(max) || max >= Math.min(90, critical))
    throw Error("Insufficient shared free quota");
  return { max, warning: max >= warn };
}
export function deploymentHost(
  target: Target,
  hostname: string,
  scope: string,
) {
  if (
    !/^[a-z0-9-]+\.vercel\.app$/.test(hostname) ||
    !hostname.startsWith(target.name + "-") ||
    !hostname.endsWith("-" + scope + ".vercel.app")
  )
    throw Error("Unexpected deployment address");
  return "https://" + hostname;
}
export function safeError(e: unknown) {
  const text = e instanceof Error ? e.message : "Publication failed";
  return /(?:secret|token|password|authorization:|bearer |[a-z]:[\\/]|credential|cookie=|ghp_|vcp_|\.key|\b[a-f0-9]{64}\b)/i.test(
    text,
  )
    ? "Private diagnostic withheld. Check local permissions and authentication."
    : text.replace(/https?:\/\/\S+/g, "[address]").slice(0, 220);
}
