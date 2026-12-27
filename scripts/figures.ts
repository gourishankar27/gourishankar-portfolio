import { mkdirSync, writeFileSync } from "node:fs";
import { catalog } from "../src/labs/catalog";
import { initial, renderModel } from "../src/labs/models";
mkdirSync("public/figures", { recursive: true });
for (const [id, { model }] of Object.entries(catalog)) {
  writeFileSync(
    "public/figures/" + id + ".svg",
    renderModel(model, initial[model]).svg,
  );
}
