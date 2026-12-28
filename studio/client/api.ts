import type { Doc } from "../model";
import type { Edge } from "../graph";
export type View = {
  docs: Doc[];
  approved: Doc[];
  edges: Edge[];
  missing: string[];
  preview: number;
  activity: { key: string; updated: string; action: string }[];
  releases: { id: string; status: string; created: string }[];
  encryptedCopies: string[];
  backups: { id: string; verified: string; size: number }[];
  warnings: string[];
  profile: "Owner" | "Review only";
  canPublish: boolean;
  queue: ReturnType<typeof import("../advisories").queue>;
};
export async function api(action: string, fields: object = {}) {
  const r = await fetch("/api/action", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Studio": "owner" },
    body: JSON.stringify({ ...fields, action }),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Request failed");
  return data;
}
export const size = (n: number) =>
  n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.ceil(n / 1024) + " KB";
export const stamp = (v?: string) =>
  v
    ? new Date(v).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "None yet";
