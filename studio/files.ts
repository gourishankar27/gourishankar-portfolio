import { PDFDocument, PDFName, PDFDict } from "pdf-lib";
import sharp from "sharp";
import { extname } from "node:path";
import { randomUUID } from "node:crypto";
import { hash, store } from "./paths";
import type { Store } from "./db";
import type { Item } from "./model";
export async function upload(
  db: Store,
  name: string,
  raw: Buffer,
  category: string,
  replace?: string,
  base?: number,
) {
  if (
    !raw.length ||
    raw.length > 25 * 1024 * 1024 ||
    name.length > 160 ||
    /[\\/:<>\x00-\x1f]/.test(name) ||
    name.includes("..")
  )
    throw Error("Use a simple filename under 25 MiB");
  const ext = extname(name).slice(1).toLowerCase(),
    digest = hash(raw);
  let web = raw,
    format = ext;
  const existing = db
    .all()
    .find((d) => d.kind === "media" && d.data.hash === digest);
  if (existing)
    throw Error(
      "Duplicate file. Use " + existing.id + " · " + existing.data.name,
    );
  if (ext === "pdf") {
    if (
      !raw.subarray(0, 5).equals(Buffer.from("%PDF-")) ||
      !raw.subarray(-1024).includes("%%EOF")
    )
      throw Error("Invalid PDF");
    const pdf = await PDFDocument.load(raw, { updateMetadata: false });
    if (!pdf.getPageCount() || pdf.getPageCount() > 500)
      throw Error("Invalid page count");
    for (const [, obj] of pdf.context.enumerateIndirectObjects()) {
      const dict =
        obj instanceof PDFDict ? obj : "dict" in obj ? obj.dict : undefined;
      if (dict instanceof PDFDict)
        for (const [k, v] of dict.entries())
          for (const t of [k, v])
            if (
              t instanceof PDFName &&
              /^(JS|JavaScript|OpenAction|AA|Launch|EmbeddedFiles?|RichMedia|XFA|SubmitForm|ImportData|GoToR)$/i.test(
                t.decodeText(),
              )
            )
              throw Error("Active or embedded PDF content is blocked");
    }
  } else if (category === "Resume PDF") throw Error("Resume requires a PDF");
  else if (["png", "jpg", "jpeg", "webp"].includes(ext)) {
    const image = sharp(raw, { limitInputPixels: 40000000 }),
      info = await image.metadata();
    if (info.format !== (ext === "jpg" ? "jpeg" : ext))
      throw Error("Mismatched image type");
    web = await image
      .rotate()
      .resize({
        width: 2200,
        height: 2200,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 86 })
      .toBuffer();
    format = "webp";
  } else if (
    ext === "mp4" &&
    raw.toString("ascii", 4, 8) === "ftyp" &&
    raw.includes("moov") &&
    raw.includes("mdat")
  )
    format = "mp4";
  else if (
    ext === "glb" &&
    raw.length > 24 &&
    raw.toString("ascii", 0, 4) === "glTF" &&
    raw.readUInt32LE(4) === 2 &&
    raw.readUInt32LE(8) === raw.length
  ) {
    const meta = JSON.parse(
      raw.toString("utf8", 20, 20 + raw.readUInt32LE(12)),
    );
    if (!meta.asset || JSON.stringify(meta).includes('"uri"'))
      throw Error("Use self-contained GLB");
  } else if (["csv", "json"].includes(ext)) {
    if (raw.length > 5000000) throw Error("Use a dataset under 5 MB");
    const text = new TextDecoder("utf-8", { fatal: true }).decode(raw);
    if (ext === "json") JSON.parse(text);
    if (text.includes("\0") || !text.trim()) throw Error("Invalid data");
    category = "Raw dataset";
  } else
    throw Error(
      "Supported formats: JPG, PNG, WebP, PDF, MP4, GLB, CSV or JSON",
    );
  const old = replace ? db.get("media:" + replace) : undefined;
  if (
    old &&
    (old.data.format !== format ||
      old.data.category === "Resume PDF" ||
      String(old.data.path).startsWith("/resumes/"))
  )
    throw Error("Use a matching format or create a new version");
  const id = old?.id || randomUUID();
  const item: Item = {
    id,
    kind: "media",
    data: {
      name,
      format,
      category,
      hash: store(db.dir, raw),
      webHash: store(db.dir, web),
      bytes: raw.length,
      webBytes: web.length,
      path: old?.data.path || "/images/library/" + id + "." + format,
      alt: old?.data.alt || "",
      caption: old?.data.caption || "",
      distribution: false,
    },
  };
  return db.save(
    [{ ...item, base: old ? Number(base) : 0 }],
    old ? "Replaced original" : "Private upload",
  );
}
