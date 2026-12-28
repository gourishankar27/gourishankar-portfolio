import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import {
  PanelsTopLeft,
  Home,
  FolderOpen,
  FlaskConical,
  BookOpen,
  ImageIcon,
  Activity,
  GitBranch,
  ChartNoAxesCombined,
  MessagesSquare,
  Search,
  ChevronRight,
  ShieldCheck,
  LockKeyhole,
  PanelLeft,
  ArrowUpRight,
  History,
  BriefcaseBusiness,
  Orbit as Stars,
  SquarePen,
  FileText,
  Palette,
  Database,
  ScanSearch,
  SlidersHorizontal,
  Trophy,
  Settings2,
  FileBadge,
  GraduationCap,
  BookMarked,
  Satellite,
  Network,
  Goal,
  Plus,
} from "lucide-react";
import { Orbit } from "@/components/Art";
import { api, size, stamp, type View } from "./api";
import { label, type Doc } from "../model";
import { Workspace } from "./workspace";

export const modules = {
  overview: ["Overview", PanelsTopLeft],
  home: ["Homepage", Home],
  profile: ["Profile", FileBadge],
  theme: ["Visual design", Palette],
  navigation: ["Navigation", SlidersHorizontal],
  project: ["Projects", FolderOpen],
  demo: ["Demonstrations", FlaskConical],
  challenge: ["Challenges", Goal],
  preset: ["Experiment presets", Satellite],
  measurement: ["Measurements", ChartNoAxesCombined],
  role: ["Recruiter profiles", BriefcaseBusiness],
  story: ["Investigations", PanelsTopLeft],
  evidence: ["Scientific evidence", ScanSearch],
  dataset: ["Datasets", Database],
  article: ["Journal", BookOpen],
  media: ["Media library", ImageIcon],
  resume: ["Resumes", FileText],
  experience: ["Experience", BriefcaseBusiness],
  education: ["Education", GraduationCap],
  skills: ["Skill categories", Stars],
  node: ["Constellation", Network],
  achievement: ["Achievements", Trophy],
  publication: ["Publications", BookMarked],
  brief: ["Application brief", BriefcaseBusiness],
  write: ["Writing assistant", SquarePen],
  knowledge: ["Public assistant", MessagesSquare],
  seo: ["SEO", Search],
  health: ["Content health", Activity],
  release: ["Releases", GitBranch],
  backup: ["Backup & recovery", History],
  system: ["System health", Settings2],
} as const;
export type Page = keyof typeof modules;
const groups: Partial<Record<Page, string>> = {
  home: "Portfolio",
  project: "Engineering",
  article: "Library",
  experience: "Career",
  write: "Discovery",
  release: "Operations",
};
const entries = Object.keys(modules) as Page[];
export function go(url: string) {
  location.hash = url;
}
function Brand() {
  return (
    <div className="word">
      <Orbit />
      <strong>
        G Shankar <span>Studio</span>
      </strong>
    </div>
  );
}
function Login({ refresh }: { refresh: () => void }) {
  const [error, set] = useState("");
  async function unlock(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await api("login", { value: new FormData(e.currentTarget).get("key") });
      refresh();
    } catch (err) {
      set((err as Error).message);
    }
  }
  return (
    <main className="lock">
      <form onSubmit={unlock} className="card">
        <Brand />
        <div className="orb">
          <LockKeyhole />
        </div>
        <h1>Unlock your workspace</h1>
        <p>
          Use the private key stored on this PC. Your drafts stay on this
          device.
        </p>
        <label>
          Owner key
          <input
            required
            type="password"
            name="key"
            autoComplete="current-password"
          />
        </label>
        <button className="primary">
          Unlock Studio <ChevronRight />
        </button>
        <p role="alert">{error}</p>
        <small>
          Find owner.key in the private Studio data folder for this launcher.
          The key never belongs in a public export.
        </small>
      </form>
    </main>
  );
}
export function Listing({ docs }: { docs: Doc[] }) {
  return (
    <div>
      {docs.map((d) => {
        const Icon = modules[d.kind][1];
        return (
          <a key={d.key} href={"#" + d.kind + "/" + d.id} className="row">
            <i>
              <Icon />
            </i>
            <div className="grow">
              <strong>{label(d)}</strong>
              <small>
                {modules[d.kind][0]} · v{d.rev} · {stamp(d.updated)}
              </small>
            </div>
            <span className={"badge " + d.state}>{d.state}</span>
            <ChevronRight />
          </a>
        );
      })}
    </div>
  );
}
function Dashboard({ view: v }: { view: View }) {
  const items = (kind: string) => v.docs.filter((d) => d.kind === kind),
    p = items("project"),
    drafts = items("article").filter((d) => d.state === "draft"),
    changes = v.docs.filter((d) => d.rev !== d.live),
    recent = [...changes]
      .sort((a, b) => b.updated.localeCompare(a.updated))
      .slice(0, 5);
  return (
    <>
      <div className="banner">
        <div>
          <span className="eyebrow">
            NIGHT SKY &nbsp; / &nbsp; {v.profile} · private workspace
          </span>
          <h1>
            Welcome, {String(items("profile")[0]?.data.name).split(" ")[0]}.
          </h1>
          <p>
            {changes.length} changes since the public baseline.{" "}
            {v.docs.filter((d) => d.state === "review").length} ready for
            review.
          </p>
          <div className="actions">
            <a className="btn primary" href="#project/new">
              <Plus />
              New project
            </a>
            <a className="btn" href="#article/new">
              <SquarePen />
              Write article
            </a>
          </div>
        </div>
        <svg className="planet" viewBox="0 0 400 210" aria-hidden="true">
          <defs>
            <radialGradient id="world" cx=".25" cy=".25" r=".78">
              <stop stopColor="#8fefdd" />
              <stop offset=".4" stopColor="#377e95" />
              <stop offset=".76" stopColor="#183f60" />
              <stop offset="1" stopColor="#081520" />
            </radialGradient>
          </defs>
          {Array.from({ length: 100 }, (_, i) => (
            <circle
              key={i}
              cx={(i * i * 53) % 401}
              cy={(i * 73) % 209}
              r={i % 9 === 0 ? 1.3 : 0.65}
              fill="#aad9fb"
            />
          ))}
          <g transform="rotate(-23 225 104)" stroke="#a4dded" fill="none">
            <ellipse cx="225" cy="104" rx="184" ry="55" opacity=".28" />
            <ellipse cx="225" cy="104" rx="147" ry="39" opacity=".7" />
            <circle cx="225" cy="104" r="72" stroke="none" fill="url(#world)" />
            <path d="M78 104a147 39 0 0 0 294 0" />
            <circle cx="93" cy="121" r="5" fill="#a1eddb" />
            <circle cx="350" cy="64" r="3" fill="#ffc886" />
          </g>
        </svg>
      </div>
      <div className="numbers">
        {(
          [
            [
              "project",
              p.length,
              "Projects",
              p.filter((d) => d.live).length + " in public baseline",
            ],
            [
              "demo",
              items("demo").length,
              "Demonstrations",
              items("challenge").length + " guided challenges",
            ],
            ["article", drafts.length, "Article drafts", "Private to this PC"],
            [
              "media",
              size(
                items("media").reduce((s, d) => s + Number(d.data.bytes), 0),
              ),
              "Media library",
              items("media").length + " files",
            ],
          ] as const
        ).map(([id, n, s, t]) => {
          const Icon = modules[id][1];
          return (
            <a key={id} href={"#" + id} className="card">
              <span className="muted">
                <Icon />
                {s}
              </span>
              <b>{n}</b>
              <small>{t}</small>
            </a>
          );
        })}
      </div>
      <div className="split">
        <section className="card">
          <div className="between">
            <h2>Continue editing</h2>
            <a href="#release">View changes →</a>
          </div>
          <Listing docs={recent} />
          {!recent.length && <p>No changes since import.</p>}
        </section>
        <section className="card">
          <h2>Workspace health</h2>
          {(
            [
              ["health", "Broken references", v.missing.length],
              [
                "health",
                "Open reviews",
                v.queue.filter((x) => !x.decision).length,
              ],
              [
                "resume",
                "Resume versions",
                items("resume").reduce((n, x) => n + x.rev, 0),
              ],
              [
                "backup",
                "Verified backup",
                stamp(v.backups.find((x) => x.verified)?.verified),
              ],
              [
                "release",
                "Local release",
                stamp(
                  v.releases.find((r) => r.status === "validated")?.created,
                ),
              ],
            ] as const
          ).map(([k, t, n]) => (
            <a className="row" href={"#" + k} key={t}>
              <span className="grow">{t}</span>
              <strong>{n}</strong>
            </a>
          ))}
          <p className="muted">
            <ShieldCheck />{" "}
            <a href="#release">Review changes for www.gshankar.me →</a>
          </p>
        </section>
      </div>
    </>
  );
}
function App() {
  const [view, set] = useState<View | null>(),
    [hash, select] = useState(location.hash),
    [collapsed, collapse] = useState(false),
    [q, query] = useState(""),
    [open, toggle] = useState(false),
    [message, notify] = useState("");
  const search = useRef<HTMLInputElement>(null);
  async function refresh() {
    try {
      set(await api("state"));
    } catch {
      set(null);
      notify("");
    }
  }
  useEffect(() => {
    queueMicrotask(refresh);
    function nav() {
      if (
        !window.dispatchEvent(
          new Event("studio:navigate", { cancelable: true }),
        )
      ) {
        history.replaceState(
          null,
          "",
          location.pathname + (document.body.dataset.editing || ""),
        );
        return;
      }
      select(location.hash);
      toggle(false);
      query("");
      notify("");
      window.scrollTo(0, 0);
    }
    function keys(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        search.current?.focus();
      }
      if (e.key === "Escape") {
        query("");
        toggle(false);
      }
    }
    addEventListener("hashchange", nav);
    addEventListener("keydown", keys);
    return () => {
      removeEventListener("hashchange", nav);
      removeEventListener("keydown", keys);
    };
  }, []);
  if (view === undefined) return <p>Opening Studio…</p>;
  if (!view) return <Login refresh={refresh} />;
  const [key, id] = hash.slice(1).split("/"),
    page = entries.find((k) => k === key) || "overview";
  return (
    <div
      className={
        "shell" + (collapsed ? " compact" : "") + (open ? " open" : "")
      }
    >
      <aside>
        <Brand />
        <nav aria-label="Studio">
          {entries.map((k) => {
            const [title, Icon] = modules[k];
            return (
              <div key={k}>
                {groups[k] && <small>{groups[k]}</small>}
                <a
                  aria-label={title}
                  aria-current={k === page ? "page" : undefined}
                  title={title}
                  href={"#" + k}
                  onClick={() => toggle(false)}
                >
                  <Icon />
                  <span>{title}</span>
                </a>
              </div>
            );
          })}
        </nav>
        <button
          className="local"
          aria-label="Lock Studio"
          onClick={async () => {
            await api("logout");
            notify("");
            set(null);
          }}
        >
          <LockKeyhole />
          <span>Lock Studio</span>
        </button>
      </aside>
      <main>
        <header>
          <button
            aria-label="Toggle sidebar"
            onClick={() =>
              innerWidth < 900 ? toggle(!open) : collapse(!collapsed)
            }
          >
            <PanelLeft />
          </button>
          <strong>{modules[page][0]}</strong>
          <div className="grow" />
          <div className="finder">
            <Search />
            <input
              aria-label="Search Studio"
              placeholder="Search content"
              ref={search}
              value={q}
              onChange={(e) => query(e.target.value)}
            />
            <kbd>Ctrl K</kbd>
            {q && (
              <div className="card results">
                <Listing
                  docs={view.docs
                    .filter((d) =>
                      (d.kind + " " + label(d) + " " + JSON.stringify(d.data))
                        .toLowerCase()
                        .includes(q.toLowerCase()),
                    )
                    .slice(0, 10)}
                />
                <button onClick={() => query("")}>Clear search</button>
              </div>
            )}
          </div>
          <span className="status">
            <i />
            {view.profile}
          </span>
          <a
            className="btn"
            href={"http://" + location.hostname + ":" + view.preview}
            target="_blank"
            rel="noreferrer"
          >
            <span>Preview</span>
            <ArrowUpRight aria-label="Open preview" />
          </a>
        </header>
        <div className="body">
          {message && (
            <div role="status" className="notice" onClick={() => notify("")}>
              {message}
            </div>
          )}
          {page === "overview" ? (
            <Dashboard view={view} />
          ) : (
            <Workspace key={hash} {...{ view, page, id, refresh, notify }} />
          )}
        </div>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
