import { z } from "zod";
import sharp from "sharp";
import { blob, hash, store } from "./paths";
import { clean, slug, type Fields, type Item } from "./model";
import type { Store } from "./db";
import { health } from "./quality";

const image = z.strictObject({
  path: z
    .string()
    .regex(
      /^\/(?:images|projects|figures)\/[a-z0-9_/-][a-z0-9_./-]*\.(?:webp|png|jpe?g)$/i,
    )
    .refine((p) => !p.includes("..") && !p.includes("//")),
  digest: z.string().regex(/^[a-f0-9]{64}$/),
  rights: z.literal(true),
  alt: z.string().trim().min(1).max(500),
  bytes: z.base64().max(14000000),
});
const envelope = z.strictObject({
  version: z.literal(1),
  slug,
  article: z.record(z.string(), z.unknown()),
  figures: z.array(image).max(12),
});
function validate(raw: unknown) {
  const data = envelope.parse(raw);
  const fields = clean({
    kind: "article",
    id: data.slug,
    data: data.article,
  }).data;
  if (
    fields.publishedAt ||
    /(?:\b[a-z]:[\\/](?!\/)|\bfile:|(?:^|[ ("])\/(?:Users|home|private|api|studio)\/|(?:^|\/)\.\.\/|(?:%2e|%5c)|(?:gh[pousr]_|sk-)[A-Za-z0-9_]{12}|(?:password|token|secret|api[_-]?key)\s*[:=]\s*\S+)/i.test(
      JSON.stringify([fields, data.figures.map((m) => m.alt)]),
    )
  )
    throw Error("Remove local paths, credentials and publication state");
  if (
    new Set(data.figures.map((x) => x.digest)).size !== data.figures.length ||
    new Set(data.figures.map((x) => x.path)).size !== data.figures.length
  )
    throw Error("Duplicate figure");
  for (const f of data.figures)
    if (!String(fields.body).includes("](" + f.path + ")"))
      throw Error("Unrelated figure");
  for (const link of String(fields.body).matchAll(/\]\(([^)]+)\)/g)) {
    const target = link[1];
    if (
      !/^(?:https:\/\/[^@\\\s]+|\/(?!\/)[\w./?#=&-]+|#[\w-]+)$/.test(target) ||
      target.includes("..")
    )
      throw Error("Unexpected article destination");
  }
  if (
    /(?:\\{2,}|(?:^|[\s("''])\.\.[\\/]|(?:^|[\s("''])\/(?:etc|mnt|tmp|var|root)\/)/i.test(
      String(fields.body),
    )
  )
    throw Error("Remove local paths");
  return { ...data, article: fields };
}
export async function pack(db: Store, key: string, selected: unknown) {
  const doc = db.get(key);
  if (doc.kind !== "article") throw Error("Select one article");
  const figures = [];
  for (const id of z.array(slug).max(12).parse(selected)) {
    const d = db.get("media:" + id),
      v = d.data;
    if (
      !v.distribution ||
      ["archived", "withdrawn"].includes(d.state) ||
      !/\.(?:webp|png|jpe?g)$/i.test(String(v.path))
    )
      throw Error("Confirm figure rights and format first");
    const b = await sharp(blob(db.dir, v.webHash), {
      limitInputPixels: 16000000,
    })
      .rotate()
      .webp({ quality: 90 })
      .toBuffer();
    figures.push({
      path: v.path,
      digest: hash(b),
      rights: true,
      alt: v.alt,
      bytes: b.toString("base64"),
    });
  }
  return validate({
    version: 1,
    slug: doc.id,
    article: { ...doc.data, publishedAt: null },
    figures,
  });
}
export async function transfer(db: Store, input: Fields) {
  const pkg = validate(input.package),
    digest = hash(JSON.stringify(pkg)),
    receipt = "draft-import:" + digest;
  const id = slug.parse(input.slug || pkg.slug);
  const buffers = await Promise.all(
    pkg.figures.map(async (f) => {
      const b = Buffer.from(f.bytes, "base64");
      if (
        hash(b) !== f.digest ||
        b.toString("ascii", 8, 12) !== "WEBP" ||
        b.readUInt32LE(4) + 8 !== b.length
      )
        throw Error("Damaged image");
      const pic = sharp(b, { limitInputPixels: 16000000 });
      const meta = await pic.metadata();
      if (meta.format !== "webp" || meta.pages || meta.exif || meta.xmp)
        throw Error("Use a still WebP without metadata");
      return pic.webp({ quality: 90 }).toBuffer();
    }),
  );
  const docs = db.all(),
    approved = db.all("approved"),
    prior = db.setting(receipt);
  const existing = docs.find((x) => x.key === "article:" + id);
  const files: Item[] = [],
    issues: string[] = [];
  const article: Item = { kind: "article", id, data: { ...pkg.article } };
  if (existing)
    issues.push("Slug already in use. Choose a new slug or cancel.");
  if (prior) issues.push("Already imported as " + prior);
  for (const [i, f] of pkg.figures.entries()) {
    const b = buffers[i],
      h = hash(b),
      name = "journal-" + h.slice(0, 24),
      path = "/images/library/" + name + ".webp";
    if (
      docs.some(
        (d) =>
          d.kind === "media" &&
          (d.id === name ||
            d.data.path === path ||
            d.data.webHash === h ||
            d.data.path === f.path),
      )
    )
      issues.push(
        "Media conflict at " +
          f.path +
          ". Reuse an approved image by leaving it out of the package.",
      );
    article.data.body = String(article.data.body).replaceAll(
      "](" + f.path + ")",
      "](" + path + ")",
    );
    files.push(
      clean({
        id: name,
        kind: "media",
        data: {
          hash: h,
          webHash: h,
          bytes: b.length,
          webBytes: b.length,
          format: "webp",
          path,
          name: name + ".webp",
          distribution: false,
          alt: f.alt,
          caption: "",
          category: "Research figure",
        },
      }),
    );
  }
  const check = [
    ...approved.filter((x) => x.key !== "article:" + id),
    ...[article, ...files].map((x) => ({
      ...x,
      key: x.kind + ":" + x.id,
      state: "draft" as const,
      rev: 1,
      approved: null,
      live: null,
      prepared: null,
      updated: "",
    })),
  ];
  issues.push(...health(check).errors);
  for (const m of String(article.data.body).matchAll(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
  )) {
    if (
      !m[1].trim() ||
      !check.some(
        (d) =>
          d.kind === "media" &&
          d.data.path === m[2] &&
          (d.data.distribution || files.some((x) => x.id === d.id)),
      )
    )
      issues.push("Check image description, media and rights");
  }
  const token = hash(
    JSON.stringify([
      digest,
      id,
      docs.map((d) => [d.key, d.rev, d.state, d.approved]),
    ]),
  );
  const report = {
    token,
    issues,
    id,
    projects: article.data.projectIds,
    figures: files.length,
    existingRevisions: existing ? db.history(existing.key).length : 0,
  };
  if (input.action !== "importDraft") return report;
  if (input.confirm !== true || input.token !== token || issues.length)
    throw Error("Resolve conflicts and refresh the dry run");
  buffers.forEach((b) => store(db.dir, b));
  db.importOnce(receipt, id, [article, ...files]);
  return report;
}
