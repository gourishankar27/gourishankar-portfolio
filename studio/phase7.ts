import { isDeepStrictEqual } from "node:util";
import { seed } from "./import";
import { backup } from "./backup";
import { hash, ownerProfile } from "./paths";
import type { Store } from "./db";
import origins from "./phase7-origins.json";

// Hashes of public, non-media seed data at 4900a1c. Null denotes a new key.
// Never read a private Markdown folder, infer approval, or change the delivery receipt.
export function proposePhase7(db: Store, apply = false) {
  if (ownerProfile || process.env.STUDIO_OFFLINE !== "1")
    throw Error("Use an offline recovery copy");
  const known: Record<string, string | null> = origins;
  const docs = new Map(db.all().map((d) => [d.key, d]));
  let conflicts = 0;
  const proposals = seed(undefined, "").flatMap((item) => {
    const key = item.kind + ":" + item.id;
    if (!Object.hasOwn(known, key)) return [];
    const old = docs.get(key);
    if (old && isDeepStrictEqual(old.data, item.data)) return [];
    if (
      (old &&
        (old.state !== "approved" ||
          old.rev !== old.approved ||
          old.live !== old.approved ||
          hash(JSON.stringify(old.data)) !== known[key])) ||
      (!old && known[key] !== null) ||
      db.db.prepare("SELECT key FROM withdrawals WHERE key=?").get(key)
    ) {
      conflicts++;
      return [];
    }
    return [{ ...item, base: old?.rev ?? 0 }];
  });
  if (apply && proposals.length) {
    if (conflicts)
      throw Error(
        "Review later edits and withdrawals before staging the upgrade.",
      );
    backup(db);
    db.save(proposals, "Phase 7 rehearsal proposals");
  }
  return { count: proposals.length, conflicts };
}
