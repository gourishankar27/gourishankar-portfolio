import { spawnSync } from "node:child_process";
import { join } from "node:path";
const base = "http://127.0.0.1:3402";
const marker = await fetch(base + "/release-id.txt", {
  redirect: "error",
  signal: AbortSignal.timeout(5000),
}).catch(() => null);
if (!marker?.ok || !/^[0-9a-f-]{36}$/.test(await marker.text()))
  throw Error(
    "Start the Phase 4 optimized candidate on port 3402 before regression.",
  );
function run(entry, ...args) {
  const result = spawnSync(process.execPath, [entry, ...args], {
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", BASE_URL: base },
    stdio: "inherit",
    windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const npm = process.env.npm_execpath;
if (!npm) throw Error("Use npm.cmd run studio:regression");
run(npm, "audit");
run(npm, "audit", "--prefix", join("studio", "publish", "public"));
for (const script of ["typecheck", "lint", "test", "build"])
  run(npm, "run", script);
for (const name of ["portfolio", "profile"])
  run("scripts/validate-" + name + ".mjs", "--base-url", base);
run(npm, "run", "test:e2e");
console.log(
  "Regression finished. Hosted checks, editor rehearsals and physical QA are separate.",
);
