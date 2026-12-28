import { useRef, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  CloudUpload,
  GitBranch,
  Globe,
  LoaderCircle,
  X,
} from "lucide-react";
import type { LivePlan } from "../publish/live-git";
import type { statusPage } from "../publish/jobs";
import { api, stamp } from "./api";
type Snapshot = ReturnType<typeof statusPage>;
type Props = {
  data: Snapshot;
  locked: boolean;
  run: (op: string, fields: object) => Promise<void>;
};
export function LivePublish({ data, locked, run }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [plan, setPlan] = useState<LivePlan>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [accepted, accept] = useState(false);
  const list = data.queue.filter((j) =>
    j.target.startsWith("github/production/"),
  );
  const latest = list.find((j) => j.deployment),
    verified = list.find((j) => j.verified);
  const waiting = latest && !latest.verified && latest.deployment && !data.busy;
  async function inspect() {
    if (locked || busy) return;
    setBusy(true);
    setPlan(undefined);
    setError("");
    accept(false);
    ref.current?.showModal();
    try {
      setPlan(await api("publisher", { payload: { op: "reviewLive" } }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (data.offline)
    return (
      <section className="livePanel" aria-label="Local rehearsal">
        <h2>Local workspace</h2>
        <p>
          Production publishing is disabled. Prepare and inspect a local
          candidate below.
        </p>
      </section>
    );
  const removed =
    plan?.changes.filter((c) => c.action === "Remove").length || 0;
  return (
    <section className="livePanel" aria-label="Production publishing">
      <div className="liveSummary">
        <div className="liveBadge">
          <Globe aria-hidden />
        </div>
        <div className="grow">
          <span className="eyebrow">PRODUCTION</span>
          <h2>
            <a href="https://www.gshankar.me/" target="_blank" rel="noreferrer">
              www.gshankar.me <ArrowUpRight aria-hidden />
            </a>
          </h2>
          <small>
            <GitBranch aria-hidden /> master · GitHub → Vercel
          </small>
        </div>
        <button
          className="primary liveButton"
          disabled={busy || locked}
          onClick={inspect}
        >
          <CloudUpload aria-hidden />
          Publish to www.gshankar.me
        </button>
      </div>
      <div className="liveBottom">
        <span>
          {verified ? (
            <>
              <CheckCircle2 aria-hidden /> Last verified{" "}
              {stamp(verified.verified!)} · {verified.deployment?.slice(0, 8)}
            </>
          ) : (
            "Review approved changes before publishing. Drafts stay private."
          )}
        </span>
        {waiting && (
          <button
            onClick={() => run("checkLive", { job: latest.id })}
            disabled={locked}
          >
            Recheck deployment
          </button>
        )}
      </div>
      <dialog ref={ref} className="liveDialog" aria-labelledby="liveHeading">
        <div className="actions">
          <span className="eyebrow grow">PUBLIC WEBSITE</span>
          <button
            aria-label="Close production review"
            onClick={() => ref.current?.close()}
          >
            <X aria-hidden />
          </button>
        </div>
        <h2 id="liveHeading">Review production changes</h2>
        {busy && (
          <p role="status">
            <LoaderCircle aria-hidden /> Checking the approved records and
            GitHub master…
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        {plan && (
          <>
            <p>
              www.gshankar.me · master at <code>{plan.base.slice(0, 8)}</code>
            </p>
            <div className="liveCounts">
              <b>{plan.approved} approved</b>
              <b>{plan.excluded} working revisions excluded</b>
            </div>
            {plan.changes.length === 0 ? (
              <p role="status">
                No approved changes to publish. Your approved files match
                GitHub.
              </p>
            ) : (
              <>
                <h3>
                  {plan.changes.length} changed{" "}
                  {plan.changes.length === 1 ? "file" : "files"}
                </h3>
                <ul
                  className="liveFiles"
                  tabIndex={0}
                  aria-label="Changes to public files"
                >
                  {plan.changes.map((c) => (
                    <li key={c.path}>
                      <b>{c.action}</b>
                      <div>
                        {c.path}
                        {c.fields.length > 0 && (
                          <small>{c.fields.join(", ")}</small>
                        )}
                        {c.preview?.map((p) => (
                          <div key={p.field} className="textChange">
                            {c.fields.length > 1 && <b>{p.field}</b>}
                            <span>Before</span> {p.before || "Empty"}
                            <span>After</span> {p.after || "Empty"}
                          </div>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
                {removed > 0 && (
                  <p role="alert">
                    {removed} files will leave the website. Earlier Git history
                    and downloads may still contain them.
                  </p>
                )}
                {plan.warnings.length > 0 && (
                  <details>
                    <summary>{plan.warnings.length} content warnings</summary>
                    {plan.warnings.map((w, i) => (
                      <p key={i}>{w}</p>
                    ))}
                  </details>
                )}
                <p>
                  Studio will back up your work, test the build, push these
                  files and a release ID to the public GitHub repository, then
                  check Vercel and the live website. Keep Studio running.
                </p>
                <label className="confirmLive">
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={(e) => accept(e.target.checked)}
                  />
                  I reviewed these changes and have permission to publish them
                  publicly.
                </label>
              </>
            )}
          </>
        )}
        <div className="actions liveFoot">
          <button onClick={() => ref.current?.close()}>
            {busy || plan?.changes.length ? "Cancel" : "Done"}
          </button>
          {Boolean(plan?.changes.length) && (
            <button
              className="primary"
              disabled={!accepted || locked || busy}
              onClick={() => {
                if (!plan || !accepted) return;
                accept(false);
                ref.current?.close();
                void run("goLive", {
                  fingerprint: plan.fingerprint,
                  confirmed: true,
                });
              }}
            >
              Confirm and publish
            </button>
          )}
        </div>
      </dialog>
    </section>
  );
}
