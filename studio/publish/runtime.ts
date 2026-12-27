import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { existsSync, openSync, closeSync, unlinkSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { z } from "zod";
import { child, json, write } from "../paths";
import type { Store } from "../db";
import { getManifest, location, validate } from "./package";

export const localPort = Number(process.env.CANDIDATE_PORT || 3402);
const receipt = z.object({
  pid: z.number().int().positive(),
  id: z.uuid(),
  port: z.number().int().min(1024).max(65535),
  control: z.string().length(64),
  mode: z.enum(["local", "review", "beta"]),
});
export function processEnv() {
  const keys =
    /^(PATH|SYSTEMROOT|APPDATA|LOCALAPPDATA|USERPROFILE|TEMP|TMP|HOMEDRIVE|HOMEPATH|COMSPEC|PATHEXT|ProgramFiles|NUMBER_OF_PROCESSORS|PROCESSOR_ARCHITECTURE|WINDIR)$/i;
  return {
    ...Object.fromEntries(
      Object.entries(process.env).filter(([key]) => keys.test(key)),
    ),
    NEXT_TELEMETRY_DISABLED: "1",
    NODE_ENV: "production" as const,
    VERCEL_TELEMETRY_DISABLED: "1",
    CI: "1",
  };
}
function controlFile(db: Store, port: number) {
  return child(db.dir, "candidate-" + port + ".json");
}
export function running(db: Store, port: number) {
  const file = controlFile(db, port);
  if (!existsSync(file)) return;
  const r = receipt.parse(json(file));
  if (r.port !== port) throw Error("Invalid local listener");
  return r;
}
async function control(row: z.infer<typeof receipt>, stop = false) {
  try {
    const res = await fetch(
      "http://127.0.0.1:" + row.port + "/__local_health",
      {
        redirect: "error",
        method: "POST",
        headers: { "x-control": row.control },
        body: stop ? "stop" : "ping",
        signal: AbortSignal.timeout(1300),
      },
    );
    return res.ok && (await res.text()) === row.pid + ":" + row.id;
  } catch {
    return false;
  }
}
export async function stopListener(db: Store, port: number) {
  const row = running(db, port);
  if (row && (await control(row, true))) {
    unlinkSync(controlFile(db, port));
    await wait(400);
  }
}
export async function startListener(
  db: Store,
  id: string,
  port = localPort,
  mode: "local" | "review" | "beta" = "local",
  restore = false,
) {
  const selected = validate(db, id, restore);
  if (
    selected.target.environment !== mode ||
    selected.target.provider !== "simulation"
  )
    throw Error("Select a matching local rehearsal package.");
  const existing = running(db, port);
  if (existing && (await control(existing))) {
    if (existing.id === id && existing.mode === mode) return existing;
    if (mode !== "local" || existing.mode !== "local")
      throw Error("Simulation port occupied. Select another release.");
    await stopListener(db, port);
  }
  if (
    !Number.isInteger(port) ||
    port < 1024 ||
    port > 65535 ||
    [3100, 3200, 3300, 3301, 3400, 3401].includes(port)
  )
    throw Error("Choose a dedicated local port.");
  const dir = location(db, id);
  const fd = openSync(child(dir, "listener-" + port + ".log"), "a");
  const secret = randomBytes(32).toString("hex");
  const proc = spawn(
    process.execPath,
    [join(process.cwd(), "studio/publish/listener.cjs"), String(port), mode],
    {
      cwd: child(dir, "site"),
      detached: true,
      windowsHide: true,
      stdio: ["ignore", fd, fd, "ipc"],
      env: processEnv(),
    },
  );
  closeSync(fd);
  const row = receipt.parse({
    id: selected.id,
    port,
    pid: proc.pid,
    control: secret,
    mode,
  });
  proc.send({ secret, id });
  proc.disconnect();
  proc.unref();
  for (let i = 0; i < 90; i++) {
    await wait(250);
    if (await control(row)) {
      write(controlFile(db, port), row);
      return row;
    }
    if (proc.exitCode !== null) break;
  }
  if (proc.exitCode === null) proc.kill();
  throw Error(
    "Cannot start the selected package on loopback. Check for a port conflict.",
  );
}
export function latest(db: Store) {
  const id = db.db
    .prepare(
      "SELECT id FROM releases WHERE status='validated' AND json_extract(manifest,'$.schema')=2 AND json_extract(manifest,'$.target.environment')='local' ORDER BY created DESC LIMIT 1",
    )
    .get()?.id;
  if (!id) throw Error("Prepare a local candidate first.");
  return getManifest(db, String(id));
}
