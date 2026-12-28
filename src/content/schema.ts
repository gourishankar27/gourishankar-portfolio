import { z } from "zod";
import { catalog } from "@/labs/catalog";
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);
const local = /^\/(?!\/)[a-z0-9_./-]+(#[\w-]+)?$/i;
const link = z
  .string()
  .refine(
    (x) =>
      (local.test(x) && !x.includes("..")) ||
      (/^https:\/\//.test(x) && URL.canParse(x)),
  );
export const record = z
  .strictObject({
    slug,
    title: z.string().min(1).max(160),
    author: z.string().min(1),
    summary: z.string().min(1).max(500),
    projectIds: z.array(slug.refine((id) => Object.hasOwn(catalog, id))).min(1),
    topics: z.array(z.string().min(1)),
    sources: z.array(link).min(1),
    status: z.enum(["draft", "published"]),
    revision: z.number().int().positive(),
    publishedAt: z.iso.datetime({ offset: true }).nullable(),
    updatedAt: z.iso.datetime({ offset: true }),
    correctionNote: z.string().max(5000).optional(),
    body: z.string().min(1).max(200000),
  })
  .superRefine((a, ctx) => {
    if (
      a.status === "published" &&
      (!a.publishedAt ||
        Date.parse(a.publishedAt) > Date.now() ||
        Date.parse(a.updatedAt) < Date.parse(a.publishedAt))
    )
      ctx.addIssue({
        code: "custom",
        message: "Missing or invalid publication date",
      });
    if (/!\[[^\]]*\]\((?!\/(?:projects|images|figures)\/)/i.test(a.body))
      ctx.addIssue({
        code: "custom",
        message: "Use reviewed local figures only",
      });
  });
export type Article = z.infer<typeof record>;
export function checkSnapshot(rows: unknown, withdrawn: string[] = []) {
  const data = z.array(record).parse(rows);
  if (new Set(data.map((a) => a.slug)).size !== data.length)
    throw Error("Duplicate article");
  for (const a of data)
    if (a.status !== "published" || withdrawn.includes(a.slug))
      throw Error("Private or withdrawn article in snapshot");
  return data;
}
