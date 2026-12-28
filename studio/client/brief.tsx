import { useState, useMemo } from "react";
import { brief, library, publicLinks, type Need, type Role } from "../brief";
import type { View } from "./api";
export function ApplicationBrief({ view }: { view: View }) {
  const items = useMemo(() => library(view.approved), [view]);
  const [raw, input] = useState(""),
    [needs, set] = useState<Need[]>([]),
    [role, choose] = useState<Role>("robotics"),
    [ids, pick] = useState<string[]>([]),
    [message, notify] = useState("");
  const selected = ids.flatMap((id) => items.filter((x) => x.id === id));
  const links = publicLinks(role, ids, items, view.approved);
  function reset(value = "") {
    input(value);
    set([]);
    pick([]);
    notify("");
  }
  function build() {
    const result = brief(raw, items);
    set(result.needs);
    choose(result.role);
    pick(result.ids);
    notify("");
  }
  return (
    <div className="application">
      <div className="card privateInput">
        <span className="eyebrow">Private · in memory only</span>
        <h1>Application brief</h1>
        <p>
          One requirement per line works best. Changing the input clears your
          selections. Leaving this panel clears the brief.
        </p>
        <label>
          Job description
          <textarea
            autoComplete="off"
            spellCheck={false}
            maxLength={16000}
            rows={6}
            value={raw}
            onChange={(e) => reset(e.target.value)}
          />
        </label>
        <div className="actions">
          <button className="primary" disabled={!raw.trim()} onClick={build}>
            Prepare brief
          </button>
          <button onClick={() => reset()}>Clear brief</button>
        </div>
      </div>
      {needs.length > 0 && (
        <>
          <section className="card">
            <h2>Requirements and gaps</h2>
            <p>
              Suggestions use published evidence. A shared term alone cannot
              verify experience. Check each connection and edit the notes before
              printing.
            </p>
            {needs.map((need, i) => {
              const item = items.find((x) => x.id === need.project);
              const patch = (value: Partial<Need>) =>
                set(needs.with(i, { ...need, ...value }));
              return (
                <div className="need" key={i}>
                  <div>
                    <strong>{need.text}</strong>
                    <label>
                      Related work
                      <select
                        value={need.project}
                        onChange={(e) =>
                          patch({
                            project: e.target.value,
                            gap: "No verified result",
                          })
                        }
                      >
                        <option value="">No citation</option>
                        {items.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Gap or interview note
                      <textarea
                        autoComplete="off"
                        spellCheck={false}
                        rows={2}
                        value={need.gap}
                        onChange={(e) => patch({ gap: e.target.value })}
                      />
                    </label>
                    <p className="printedNote">{need.gap}</p>
                  </div>
                  {item ? (
                    <div>
                      <a href={item.source} target="_blank" rel="noreferrer">
                        {item.title} ↗
                      </a>
                      <p>
                        {item.kind} · {item.outcome}
                      </p>
                      <p>{item.contribution}</p>
                      <small>{item.scope}</small>
                    </div>
                  ) : (
                    <p>No verified result</p>
                  )}
                </div>
              );
            })}
          </section>
          <section className="card">
            <h2>Talking points</h2>
            <label>
              Suggested résumé and profile
              <select
                value={role}
                onChange={(e) => {
                  choose(e.target.value as Role);
                  notify("");
                }}
              >
                <option value="robotics">Robotics & autonomy</option>
                <option value="ai">Applied AI</option>
              </select>
            </label>
            {selected.map((x, i) => (
              <div className="need" key={x.id}>
                <div>
                  <strong>
                    {i + 1} · {x.title}
                  </strong>
                  <p>{x.question}</p>
                </div>
                <div className="actions">
                  {i > 0 && (
                    <button
                      onClick={() => {
                        pick(ids.with(i, ids[i - 1]).with(i - 1, x.id));
                        notify("");
                      }}
                    >
                      Move up
                    </button>
                  )}
                  <button
                    onClick={() => {
                      pick(ids.filter((id) => id !== x.id));
                      notify("");
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            {ids.length < 3 && (
              <label>
                Add a public project
                <select
                  value=""
                  onChange={(e) => {
                    pick([...ids, e.target.value]);
                    notify("");
                  }}
                >
                  <option value="" disabled>
                    Choose a project
                  </option>
                  {items
                    .filter((x) => !ids.includes(x.id))
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title}
                      </option>
                    ))}
                </select>
              </label>
            )}
            <h3>Public links only</h3>
            <div className="safeLinks">
              {links.map((url) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  {url}
                </a>
              ))}
            </div>
            <div className="actions">
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(links.join("\n"));
                    notify("Copied public links");
                  } catch {
                    notify("Select the public links above to copy.");
                  }
                }}
              >
                Copy public links
              </button>
              <button onClick={() => window.print()}>
                Print private brief
              </button>
            </div>
            <p role="status">{message}</p>
          </section>
        </>
      )}
    </div>
  );
}
