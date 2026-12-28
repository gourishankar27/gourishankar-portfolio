import { csv, evaluation, summarize, type Evaluation } from "../src/lib/rfq";
import type { Doc, Fields } from "./model";
export function aggregateErrors(d: Doc, docs: Doc[]) {
  const errors: string[] = [];
  const data = (d.data.evaluation as Evaluation | undefined) ?? evaluation;
  if (data.download === "verified" && !csv(data))
    errors.push("CSV permission requires a verified public rights source");
  const { expected, overall } = summarize(data);
  const steps = d.data.steps as Fields[];
  for (const k of Object.keys(expected) as (keyof typeof expected)[]) {
    const m = docs.find((x) => x.key === "measurement:rfq-" + k);
    if (
      !m ||
      m.data.project !== d.data.project ||
      m.data.value !== expected[k] ||
      m.data.denominator !== (k === "lines" ? overall.lines : overall.total) ||
      !steps.some((s) => s.source === m.data.source)
    )
      errors.push("Reconcile the " + k + " total and pinned evaluation");
  }
  if (
    data.rows.some((row) => {
      const old = evaluation.rows.find((r) => r.size === row.size);
      return !old || old.a !== row.a || old.b !== row.b || old.d !== row.d;
    })
  )
    errors.push(
      "The recorded groups must match the reviewed evaluation revision",
    );
  return errors;
}
