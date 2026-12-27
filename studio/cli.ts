import { randomBytes } from "node:crypto";
import { connect } from "node:net";
import { spawn } from "node:child_process";
import { existsSync, openSync, closeSync, readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { child, home, dataDir, json, write } from "./paths";
import { initialize } from "./db";
import { operations } from "./operations";
import { counts, seed } from "./import";
const editor = Number(process.env.STUDIO_PORT || 3300),
  preview = Number(process.env.PREVIEW_PORT || 3301);
const command = process.argv[2] || "both";
function busy(port: number) {
  return new Promise<boolean>((resolve) => {
    const s = connect(port, "127.0.0.1");
    s.on("connect", () => {
      s.destroy();
      resolve(true);
    });
    s.on("error", () => resolve(false));
  });
}
async function manage(port: number, stop = false) {
  const origin = "http://127.0.0.1:" + port,
    record = child(dataDir, "runtime-" + port + ".json");
  if (!existsSync(record)) return false;
  const { pid, nonce } = json(record);
  try {
    const r = await fetch(origin + "/api/manage", {
      method: "POST",
      headers: {
        origin,
        "x-studio": "owner",
        "content-type": "application/json",
      },
      body: JSON.stringify({ nonce, stop }),
      redirect: "error",
      signal: AbortSignal.timeout(2000),
    });
    return r.ok && (await r.json()).pid === pid;
  } catch {
    return false;
  }
}
async function launch(port: number) {
  if (await busy(port)) {
    if (!(await manage(port)))
      throw Error(
        "Port " +
          port +
          " belongs to another application. Set STUDIO_PORT and PREVIEW_PORT to a free pair.",
      );
    return;
  }
  const nonce = randomBytes(32).toString("hex"),
    log = child(dataDir, "runtime-" + port + ".log"),
    fd = openSync(log, "a");
  const service = spawn(
    process.execPath,
    [
      "--import",
      "tsx",
      "studio/start.ts",
      "serve",
      port === editor ? "studio" : "preview",
    ],
    {
      windowsHide: true,
      detached: true,
      stdio: ["ignore", fd, fd],
      env: {
        ...process.env,
        STUDIO_CONTROL: nonce,
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  );
  closeSync(fd);
  service.unref();
  write(child(dataDir, "runtime-" + port + ".json"), {
    pid: service.pid,
    nonce,
  });
  for (let i = 0; i < 160; i++) {
    await sleep(350);
    if (await manage(port)) return;
    if (service.exitCode !== null) break;
  }
  throw Error(
    "Service failed on " +
      port +
      ". Inspect " +
      log +
      "\n" +
      readFileSync(log, "utf8").slice(-500),
  );
}
async function main() {
  if (Number(process.versions.node.split(".")[0]) < 24)
    throw Error("Use Node.js 24 or later");
  if (
    editor === preview ||
    [editor, preview].some((p) => !Number.isInteger(p) || p < 1024 || p > 65535)
  )
    throw Error("Choose two distinct valid ports");
  if (command === "dry-run") {
    console.log(counts(seed()));
    return;
  }
  home(dataDir);
  if (command === "stop") {
    for (const p of [preview, editor])
      if (await busy(p))
        console.log(
          p,
          (await manage(p, true))
            ? "Stopping Studio listener"
            : "Unrelated process left running",
        );
    return;
  }
  if (["studio", "preview", "both", "open"].includes(command)) {
    const ports =
      command === "studio"
        ? [editor]
        : command === "preview"
          ? [preview]
          : [editor, preview];
    for (const p of ports)
      if ((await busy(p)) && !(await manage(p)))
        throw Error("Port " + p + " occupied. Existing process left running.");
    for (const p of ports) {
      await launch(p);
      console.log("Ready http://localhost:" + p);
    }
    if (command === "open" && process.platform === "win32")
      spawn("explorer.exe", ["http://localhost:" + editor], {
        windowsHide: true,
        detached: true,
        stdio: "ignore",
      }).unref();
    return;
  }
  const db = initialize();
  try {
    if (command === "reconcile") {
      for (const item of seed()) {
        const previous = db.history(item.kind + ":" + item.id).at(-1);
        if (
          !previous ||
          JSON.stringify(previous.data) !== JSON.stringify(item.data)
        )
          console.log(
            previous ? "Source changed" : "Not imported",
            item.kind,
            item.id,
          );
      }
      return;
    }
    const id =
      process.argv[3] ||
      db.db
        .prepare("SELECT id FROM backups ORDER BY created DESC LIMIT 1")
        .get()?.id;
    if (
      !["backup", "verify", "recover", "prepare", "validate", "diff"].includes(
        command,
      )
    )
      throw Error("Unknown Studio command");
    const result = await operations(db, { id, action: command });
    console.log(JSON.stringify(result, null, 2));
  } finally {
    db.close();
  }
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
