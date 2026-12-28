import { useState, useEffect, useRef } from "react";
import {
  Save,
  History,
  ChevronLeft,
  Columns2,
  Undo2,
  Plus,
} from "lucide-react";
import { ApplicationBrief } from "./brief";
import { Listing, modules, type Page } from "./main";
import { api, stamp, type View } from "./api";
import { Health, Writing, Console, Inspect } from "./discovery";
import { ReleaseReview } from "./release-review";
import { Publisher } from "./publisher";
import { Operations } from "./operations";
import { Library } from "./library";
import { Wizard, Tools } from "./engineering";
import { JournalTransfer, AnswerReview } from "./review";
import { New, Special } from "./special";
import { blanks } from "../create";
import { type Doc, type Fields, type State, label } from "../model";
import { Preview } from "./preview-pane";
export type Props = {
  view: View;
  page: Page;
  id?: string;
  refresh: () => Promise<void>;
  notify: (msg: string) => void;
};
type Revision = { rev: number; summary: string; updated: string; data: Fields };
export function Workspace(props: Props) {
  const { view, page, id } = props,
    rows = view.docs.filter((x) => x.kind === page),
    single = ["home", "theme", "profile", "navigation"].includes(page);
  const d = rows.find((x) => x.id === id) || (single ? rows[0] : undefined);
  const [filter, search] = useState("");
  if (page === "project" && (id === "new" || id?.startsWith("new?")))
    return <Wizard {...props} />;
  if (id === "new" || (page === "article" && id?.startsWith("new?")))
    return <New {...props} />;
  if (d) return <Editor {...props} d={d} />;
  if (page === "release")
    return (
      <>
        <ReleaseReview {...props} />
        <Publisher {...props} />
      </>
    );
  if (["backup", "system"].includes(page)) return <Operations {...props} />;
  if (page === "health") return <Health {...props} />;
  if (page === "brief") return <ApplicationBrief view={view} />;
  if (page === "write") return <Writing {...props} />;
  if (page === "media") return <Library view={view} />;
  return (
    <section className="card">
      <div className="between">
        <h1>{modules[page][0]}</h1>
        {!single && (page === "project" || Object.hasOwn(blanks, page)) && (
          <a className="btn primary" href={"#" + page + "/new"}>
            <Plus />
            New record
          </a>
        )}
      </div>
      {page === "article" && (
        <>
          <div className="actions">
            <a className="btn" href="#article/new">
              Start article from project
            </a>
            <a className="btn" href="#home">
              Edit Journal recommendations
            </a>
          </div>
          <JournalTransfer view={view} refresh={props.refresh} />
        </>
      )}
      {page === "knowledge" && (
        <>
          <Console />
          <AnswerReview />
        </>
      )}
      <input
        type="search"
        aria-label="Filter records"
        placeholder="Filter by name or state"
        value={filter}
        onChange={(e) => search(e.target.value)}
      />
      <Listing
        docs={rows.filter((d) =>
          (label(d) + " " + d.state)
            .toLowerCase()
            .includes(filter.toLowerCase()),
        )}
      />
    </section>
  );
}
function Editor({ view, d, notify, refresh }: Props & { d: Doc }) {
  const [v, update] = useState(d.data),
    [status, show] = useState("Saved"),
    [history, list] = useState<Revision[]>([]),
    [preview, split] = useState(true),
    [epoch, bump] = useState(0);
  const dirty = JSON.stringify(v) !== JSON.stringify(d.data);
  const busy = useRef(false),
    key = d.key;
  const uses = view.edges.filter((e) => e.target === key);
  function reset(data: Fields) {
    update(data);
    bump((n) => n + 1);
  }
  async function run(fn: () => Promise<unknown>) {
    if (busy.current) return;
    busy.current = true;
    show("Saving…");
    try {
      await fn();
      await refresh();
      show("Saved");
      notify("");
    } catch (e) {
      notify((e as Error).message);
      show("Check changes");
    } finally {
      busy.current = false;
    }
  }
  async function save(summary: string) {
    if (!dirty || busy.current) return;
    await run(() => api("save", { key, data: v, base: d.rev, summary }));
  }
  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => {
      void save("Autosave");
    }, 1300);
    const before = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    document.body.dataset.editing = location.hash;
    function leave(e: Event) {
      if (!confirm("Leave without saving these changes?")) e.preventDefault();
    }
    window.addEventListener("beforeunload", before);
    window.addEventListener("studio:navigate", leave);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeunload", before);
      window.removeEventListener("studio:navigate", leave);
    };
    // Each edit schedules its own immutable revision.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, dirty, d.rev]);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        void save("Keyboard save");
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  function transition(state: State) {
    if (
      ["withdrawn", "archived", "approved"].includes(state) &&
      !confirm(
        state === "approved"
          ? "I have checked the sources, distribution rights and affected records. Approve this revision locally?"
          : state === "withdrawn"
            ? "Permanently exclude this ID from future candidates?"
            : "Archive and remove from future candidates?",
      )
    )
      return;
    void run(() =>
      api("transition", { key, state, base: d.rev, checked: true }),
    );
  }
  return (
    <>
      <div className="between">
        <div>
          {location.hash.split("/")[2] === "review" && (
            <a
              className="btn"
              href={
                "#health/" +
                d.key +
                "/" +
                (location.hash.split("/")[3] || "All")
              }
            >
              ← Return to review queue
            </a>
          )}
          <a href={"#" + d.kind}>
            <ChevronLeft />
            {modules[d.kind][0]}
          </a>
          <h1>
            {["home", "theme", "navigation"].includes(d.kind)
              ? modules[d.kind][0]
              : label(d)}
          </h1>
          <div className="actions">
            <span className={"badge " + d.state}>{d.state}</span>
            <small>
              v{d.rev} · {stamp(d.updated)} ·{" "}
              {d.live ? "Published v" + d.live : "Private"}{" "}
              {d.prepared ? "· Prepared v" + d.prepared : ""}
            </small>
          </div>
        </div>
        <div className="actions">
          <span role="status">
            {dirty && status === "Saved" ? "Unsaved" : status}
          </span>
          <button
            title="Undo unsaved changes"
            disabled={!dirty}
            onClick={() => reset(d.data)}
          >
            <Undo2 />
          </button>
          <button aria-label="Toggle preview" onClick={() => split(!preview)}>
            <Columns2 />
          </button>
          <button
            className="primary"
            onClick={() => save("Manual save")}
            disabled={!dirty}
          >
            <Save />
            Save draft
          </button>
        </div>
      </div>
      <div className={"editor " + (preview ? "divide" : "")}>
        <div className="stack">
          <section className="card">
            <h2>Review & approval</h2>
            <details open={uses.length > 0 && uses.length < 10}>
              <summary>Where this appears · {uses.length}</summary>
              {uses.map((e) => (
                <a
                  key={e.source + e.reason}
                  className="row"
                  href={"#" + e.source.replace(":", "/")}
                >
                  <span className="grow">{e.source}</span>
                  <small>{e.reason}</small>
                </a>
              ))}
            </details>
            <div className="actions">
              {d.state === "archived" ? (
                <button onClick={() => transition("draft")}>Unarchive</button>
              ) : (
                d.state !== "withdrawn" && (
                  <>
                    {d.state === "approved" &&
                      !dirty &&
                      d.approved !== d.live && (
                        <a className="btn" href="#release">
                          Review for publication →
                        </a>
                      )}
                    {d.state !== "approved" && (
                      <button
                        disabled={dirty}
                        onClick={() =>
                          transition(
                            d.state === "review" ? "approved" : "review",
                          )
                        }
                      >
                        {d.state === "review"
                          ? "Approve revision"
                          : "Ready for review"}
                      </button>
                    )}
                    <button
                      disabled={dirty}
                      onClick={() => transition("archived")}
                    >
                      Archive
                    </button>
                    <button
                      disabled={dirty}
                      onClick={() => transition("withdrawn")}
                    >
                      Withdraw
                    </button>
                  </>
                )
              )}
              <button
                onClick={async () =>
                  list(history.length ? [] : await api("history", { key }))
                }
              >
                <History />
                History
              </button>
            </div>
            {history.map((h) => (
              <details key={h.rev}>
                <summary>
                  v{h.rev} · {h.summary} · {stamp(h.updated)}
                </summary>
                {Object.keys({ ...v, ...h.data })
                  .filter(
                    (k) => JSON.stringify(h.data[k]) !== JSON.stringify(v[k]),
                  )
                  .map((k) => (
                    <div key={k}>
                      <b>{k}</b>
                      <div className="pair">
                        <pre tabIndex={0}>
                          {JSON.stringify(h.data[k], null, 2)}
                        </pre>
                        <pre tabIndex={0}>{JSON.stringify(v[k], null, 2)}</pre>
                      </div>
                    </div>
                  ))}
                <button
                  disabled={dirty || d.rev === h.rev}
                  onClick={() =>
                    confirm("Restore as a new private revision?") &&
                    run(async () => {
                      const item = await api("restore", {
                        key,
                        base: d.rev,
                        revision: h.rev,
                      });
                      reset(item.data);
                      list([]);
                    })
                  }
                >
                  Restore v{h.rev}
                </button>
              </details>
            ))}
          </section>
          <section className="card" key={epoch}>
            <h2>{modules[d.kind][0]}</h2>
            <Inspect d={d} v={v} />
            <Tools d={d} view={view} />
            <Special kind={d.kind} {...{ v, view, refresh, d, update }} />
          </section>
        </div>
        {preview && <Preview d={d} port={view.preview} />}
      </div>
    </>
  );
}
