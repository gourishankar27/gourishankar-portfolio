import { hash } from "./paths";
import { seed } from "./import";
import { backup } from "./backup";
import type { Store } from "./db";
import origins from "./phase6-origins.json";

// Stage only exact Phase 5 inputs. Editors must review the proposals.
// Existing drafts, later edits, archives and withdrawals always win.
export function proposePhase6(db: Store, apply = false) {
  const known: Record<string, string> = origins;
  const current = new Map(db.all().map((d) => [d.key, d]));
  const skipped: string[] = [];
  const proposals = seed(undefined, "").flatMap((item) => {
    const key = item.kind + ":" + item.id;
    if (!Object.hasOwn(known, key)) return [];
    const d = current.get(key);
    if (
      !d ||
      d.rev !== d.approved ||
      d.state !== "approved" ||
      hash(JSON.stringify(d.data)) !== known[key]
    ) {
      skipped.push(key);
      return [];
    }
    return [{ ...item, base: d.rev }];
  });
  if (apply && proposals.length) {
    if (process.env.STUDIO_OFFLINE !== "1")
      throw Error("Use an isolated rehearsal profile");
    backup(db);
    db.save(proposals, "Phase 6 proposals for owner review");
  }
  return { count: proposals.length, skipped: skipped.length };
}
