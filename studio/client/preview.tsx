import { config } from "zod";

// The private preview's CSP disallows generating code at runtime.
config({ jitless: true });

// Private preview runs the real route functions in the browser with shims for Next transport.
async function boot() {
  const qs = new URLSearchParams(location.search);
  const response = await fetch(
    "/api/preview?" +
      new URLSearchParams({
        mode: qs.get("version") || "draft",
        selected: qs.get("selected") || "",
      }),
  );
  if (!response.ok)
    throw Error(
      response.status === 403
        ? "Unlock Studio in the same browser, then refresh this page."
        : (await response.json()).error,
    );
  Object.assign(window, await response.json());
  await import("./pages").then((m) => m.render());
}
boot().catch((e) => {
  document.getElementById("root")!.textContent =
    "Private preview · " + e.message;
});
