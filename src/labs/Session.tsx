"use client";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  challengeFor,
  encode,
  restore,
  type Available,
  type Assessment,
} from "./challenges";
import { config, assess, clampInputs, type Settings } from "./configuration";
import type { Inputs } from "./models";

const Route = createContext<{
  project?: string;
  token: string | null;
  restart: (token: string | null) => void;
  mark: (token: string) => void;
}>({ token: null, restart: () => {}, mark: () => {} });
export function Sessions({
  children,
  project,
  preset,
}: {
  preset?: string;
  project?: string;
  children: ReactNode;
}) {
  const [address, set] = useState({
    token: preset ?? (null as string | null),
    revision: 0,
  });
  useLayoutEffect(() => {
    if (address.revision)
      document.getElementById("demo")?.focus({ preventScroll: true });
  }, [address.revision]);
  function restart(token: string | null) {
    set((v) => ({ token, revision: v.revision + 1 }));
  }
  useEffect(() => {
    function read() {
      const params = new URLSearchParams(location.search).getAll("exp");
      const token = params.length > 1 ? "" : (params[0] ?? null);
      set((v) => (v.token === token ? v : { token, revision: v.revision + 1 }));
    }
    if (new URLSearchParams(location.search).has("exp")) queueMicrotask(read);
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  return (
    <Route.Provider
      value={{
        ...address,
        project,
        restart,
        mark: (token) => set((v) => ({ ...v, token })),
      }}
    >
      <div key={address.revision} className="experiment">
        {children}
      </div>
    </Route.Provider>
  );
}
export type Session = {
  hasExperiment: boolean;
  guided: boolean;
  start: (guided: boolean) => void;
  share: () => void;
  message: string;
  url: string;
  result: Assessment;
  model: Available;
  settings?: Settings;
};
export function useExperiment<K extends Available>(model: K) {
  const { token, restart, mark, project } = useContext(Route);
  const [base] = useState(() => restore(model, token));
  const settings = config(project || challengeFor(model).project);
  const [s, change] = useState<Inputs[K]>(() =>
    !token && settings ? (settings.defaults as Inputs[K]) : base.s,
  );
  function set(next: React.SetStateAction<Inputs[K]>) {
    change((old) =>
      clampInputs(typeof next === "function" ? next(old) : next, settings),
    );
  }
  const [report, reportLink] = useState({ message: "", url: "", snapshot: "" });
  const c = challengeFor(model),
    guided = base.guided,
    snapshot = encode(model, s, guided);
  function start(guided: boolean) {
    const token = guided
      ? encode(model, (settings?.start as Inputs[K]) ?? c.start, true)
      : null;
    const u = new URL(location.href);
    if (token) u.searchParams.set("exp", token);
    else u.searchParams.delete("exp");
    u.hash = "demo";
    if (u.href !== location.href) history.pushState(null, "", u);
    restart(token);
  }
  async function share() {
    const u = new URL(location.pathname, location.origin);
    u.searchParams.set("exp", snapshot);
    u.hash = "demo";
    if (location.href !== u.href) history.pushState(null, "", u);
    mark(snapshot);
    try {
      await navigator.clipboard.writeText(u.href);
      reportLink({ message: "Experiment link copied", url: u.href, snapshot });
    } catch {
      reportLink({
        message: "Select and copy this link",
        url: u.href,
        snapshot,
      });
    }
  }
  const session: Session = {
    hasExperiment: token !== null,
    model,
    guided,
    start,
    share,
    result: assess(model, s, settings),
    settings,
    message:
      report.snapshot === snapshot
        ? report.message
        : base.invalid
          ? "Invalid experiment. Default settings restored."
          : "",
    url: report.snapshot === snapshot ? report.url : "",
  };
  return [s, set, session] as const;
}
export function Mode({ session, ready }: { session: Session; ready: boolean }) {
  const { guided, model, start } = session,
    c = session.settings ?? challengeFor(model);
  return (
    <div className="modes">
      <div role="group" aria-label="Experiment mode" className="options">
        <button
          disabled={!ready}
          aria-pressed={!guided}
          onClick={() => !guided && start(false)}
        >
          Explore
        </button>
        <button
          disabled={!ready}
          aria-pressed={guided}
          onClick={() => !guided && start(true)}
        >
          Challenge
        </button>
      </div>
      <p>
        {guided ? (
          c.objective
        ) : model === "city" ? (
          <button
            disabled={!ready}
            className="textlink"
            onClick={() => start(true)}
          >
            Try a road closure →
          </button>
        ) : (
          c.title
        )}
      </p>
    </div>
  );
}
export function Comparison({
  session,
  running,
}: {
  session: Session;
  running?: boolean;
}) {
  const { result: r, model, guided } = session,
    c = session.settings ?? challengeFor(model);
  return (
    <div className="compare">
      <dl>
        <div>
          <dt>Baseline</dt>
          <dd>{r.baseline}</dd>
        </div>
        <div>
          <dt>Current</dt>
          <dd>{r.current}</dd>
        </div>
      </dl>
      {guided && (
        <>
          <p
            role="status"
            aria-live={running ? "off" : "polite"}
            className="verdict"
            data-success={r.success}
          >
            <strong>{r.success ? "Objective met" : "In progress"}</strong> ·{" "}
            {r.feedback}
          </p>
          <details>
            <summary>Show hint</summary>
            <p>{c.hint}</p>
          </details>
        </>
      )}
      <details>
        <summary>How it works</summary>
        <p>
          {c.explanation}{" "}
          <a
            className="textlink"
            href={model === "city" ? "#navigation" : "#results"}
          >
            Project evidence ↓
          </a>
        </p>
      </details>
    </div>
  );
}
export function Share({ session: s }: { session: Session }) {
  return (
    <div className="sharing">
      {s.guided && (
        <button className="textlink" onClick={() => s.start(true)}>
          Retry
        </button>
      )}
      <button className="textlink" onClick={s.share}>
        Copy experiment link ↗
      </button>
      <span role="status">{s.message}</span>
      {s.url && (
        <input
          aria-label="Experiment link"
          readOnly
          value={s.url}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}
