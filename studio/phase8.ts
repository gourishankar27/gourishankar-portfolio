import { backup } from "./backup";
import { ownerProfile } from "./paths";
import type { Store } from "./db";
import { clean } from "./model";
// Project-specific definitions. Numbers come only from the approved snapshots.
// New measurement proposals never inherit publication or distribution authority.
export function proposePhase8(db: Store, apply = false) {
  if (ownerProfile || process.env.STUDIO_OFFLINE !== "1")
    throw Error("Offline review only");
  const docs = db.all("approved"),
    known = new Set(db.all().map((d) => d.key));
  const proposals = [
    [
      "assistant-host",
      "adaptive-digital-assistant",
      "Android unit tests",
      "tests",
      "Selected host builds · PersonalVoice and CoreRelease",
      "1.0 preparation. Count per build profile. Hardware voice checks remain open.",
    ],
    [
      "goalie-map",
      "automated-goalie",
      "Detector mAP",
      "%",
      "Ping pong ball detector evaluation",
      "Detection quality only. No measured save or interception rate.",
    ],
    [
      "weekly-baseline",
      "sp500-deep-learning-forecasting",
      "Baseline weekly directional accuracy",
      "%",
      "Chronological 2020–2025 test window · baseline TFT",
      "Historical weekly directions only. No prediction of future performance.",
    ],
    [
      "weekly-regime",
      "sp500-deep-learning-forecasting",
      "Regime-aware weekly directional accuracy",
      "%",
      "Chronological 2020–2025 test window · regime-aware TFT",
      "Historical weekly directions only. No prediction of future performance.",
    ],
  ].flatMap(([id, project, name, unit, conditions, limitations]) => {
    if (
      known.has("measurement:" + id) ||
      db.db
        .prepare("SELECT 1 FROM withdrawals WHERE key=?")
        .get("measurement:" + id)
    )
      return [];
    const p = docs.find((d) => d.key === "project:" + project)?.data,
      e = docs.find((d) => d.key === "evidence:" + project)?.data;
    if (!p || !e?.reference) throw Error("Review the source for " + id);
    const local = docs.find(
      (x) =>
        x.kind === "media" &&
        x.data.path === e.reference &&
        x.data.distribution,
    );
    const revision =
      local?.data.webHash ||
      String(e.reference).match(/\/blob\/([a-f0-9]{40})\//)?.[1];
    const val = id.startsWith("weekly")
      ? (e.measurements as number[])[id === "weekly-baseline" ? 1 : 2]
      : Number(
          (p.metrics as { label: string; value: string }[])
            .find((x) => x.label === name)
            ?.value.replace("%", ""),
        );
    if (
      !revision ||
      !Number.isFinite(val) ||
      !JSON.stringify(p).includes(String(val))
    )
      throw Error("Check approved evidence for " + id);
    return [
      {
        ...clean({
          kind: "measurement",
          id,
          data: {
            project,
            name,
            unit,
            value: val,
            method: name,
            conditions,
            definition: name + " · " + conditions,
            limitations,
            environment: "Software evaluation",
            classification: "Software evaluation",
            source: e.reference,
            section: e.source,
            revision,
            dataset: "See cited project. Sample size unspecified.",
            sampleSize: 0,
            date: "",
            verified: false,
            distribution: false,
          },
        }),
        base: 0,
      },
    ];
  });
  if (apply && proposals.length) {
    backup(db);
    db.save(proposals, "Phase 8 evidence for owner review");
  }
  return { count: proposals.length };
}
