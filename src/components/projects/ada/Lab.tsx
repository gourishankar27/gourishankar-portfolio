"use client";

import Image from "next/image";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import {
  Comparison,
  Mode as ChallengeMode,
  Sessions,
  Share,
  useExperiment,
} from "@/labs/Session";
import { models, remember } from "@/labs/models";
import type { Demo } from "@/labs/catalog";
import {
  answer,
  fragments,
  lesson,
  modes,
  permissions,
  recovery,
  spanEnd,
  spanStart,
  voiceLimit,
  voiceState,
  type Mode,
} from "./demo";
import orb from "./media/orb.webp";
import { source, guide, library } from "./directory";
import garden from "./garden.json";
import s from "./ada.module.css";

const subscribe = () => () => {};
const scenes = ["Garden chat", "Memory", "Voice", "Study", "Recovery"] as const;
const languages = ["Python", "C++", "MATLAB"];
function StudioPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={s.stage} id="stage">
      <div className={s.bar}>
        <Image unoptimized src={orb} width={46} height={46} alt="" />
        <strong>ADA</strong>
        <span>{title}</span>
        <svg
          aria-hidden="true"
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <rect x="5" y="10" width="14" height="11" rx="3" />
          <path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" />
        </svg>
      </div>
      {children}
    </div>
  );
}
function Choices({
  label,
  values,
  current,
  select,
  disabled = false,
  children,
}: {
  label: string;
  values: readonly string[];
  current: string;
  select: (v: number) => void;
  disabled?: boolean;
  children?: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className={s.pills}>
      {values.map((name, i) => (
        <button
          key={name}
          disabled={disabled}
          aria-pressed={current === name}
          onClick={() => select(i)}
        >
          {name}
        </button>
      ))}
      {children}
    </div>
  );
}

function Garden() {
  const [topic, choose] = useState(0);
  const [access, permit] = useState(0);
  const [citation, inspect] = useState("M1");
  const sample = garden[topic];
  const run = sample.runs[access];
  const ref = run.sources.find((x) => x.label === citation);
  return (
    <div className={s.split}>
      <StudioPanel title="Garden project">
        <div className={s.chat}>
          <div className={s.bubble}>{sample.question}</div>
          <div aria-live="polite" className={s.answer}>
            <div id="reading">
              {run.answer.split(/(\[[MD]1\])/).map((part, i) =>
                i % 2 ? (
                  <button
                    key={i}
                    aria-label={"Inspect " + part.slice(1, -1)}
                    aria-pressed={citation === part.slice(1, -1)}
                    onClick={() => inspect(part.slice(1, -1))}
                  >
                    {part.slice(1, -1)}
                  </button>
                ) : (
                  part
                ),
              )}
            </div>
            {ref && (
              <blockquote>
                <b>
                  {ref.label} ·{" "}
                  {ref.label === "M1"
                    ? "Owner-approved note"
                    : "Imported document"}
                </b>
                “{ref.quote}”
                <small>
                  {ref.label === "M1" ? "Personal memory" : "garden.md"} ·
                  Characters {ref.start}–{ref.end - 1}
                </small>
              </blockquote>
            )}
          </div>
        </div>
        <div className={s.status}>
          <span>Recorded API response</span>
          <span>
            {run.sources.length}{" "}
            {run.sources.length === 1 ? "citation" : "citations"}
          </span>
        </div>
      </StudioPanel>
      <div className={s.controls}>
        <h3>Where did that answer come from?</h3>
        <p>
          Choose a question, then change which sources ADA can read. Select a
          citation to see the exact words behind it.
        </p>
        <Choices
          label="Garden question"
          values={garden.map((x) => x.name)}
          current={sample.name}
          select={choose}
        />
        <div className={s.switches}>
          <button
            role="switch"
            aria-checked={run.memory}
            onClick={() => {
              permit(run.memory ? 2 : 1);
              inspect("M1");
            }}
          >
            Use my memories <i />
          </button>
          <button
            role="switch"
            aria-checked={run.documents}
            disabled={!run.memory}
            onClick={() => {
              permit(run.documents ? 1 : 0);
              inspect(run.documents ? "M1" : "D1");
            }}
          >
            Include garden.md <i />
          </button>
        </div>
        <p className={s.hint} id="note">
          {!run.memory
            ? "Memory is off. Document retrieval also requires memory."
            : run.documents
              ? "M1 is a saved statement. D1 is evidence from a file."
              : "ADA can use the saved note. The file is out of scope."}
        </p>
        <a href={source("src/ada/retrieval.py")}>Retrieval implementation ↗</a>
      </div>
    </div>
  );
}

function Memory({
  demo,
  experiment,
}: {
  demo: Demo;
  experiment: ReturnType<typeof useExperiment<"memory">>;
}) {
  const [state, set, session] = experiment;
  const [mode, setMode] = useState<Mode>("Normal");
  const [sourceOpen, openSource] = useState(false);
  const { read, write, history } = permissions(mode);
  const data = models.memory(state);
  const hasAnswer = state.ask && read && state.saved >= 0;
  function act(action: Parameters<typeof remember>[1]) {
    openSource(false);
    set(remember(state, action));
  }
  return (
    <>
      <div className={s.split}>
        <StudioPanel title={mode + " chat"}>
          <div className={s.chat}>
            <div className={s.bubble}>
              Which programming language do I prefer?
            </div>
            <div className={s.reply} aria-live="polite">
              <b id="reading">
                {!read
                  ? state.ask
                    ? "No approved answer"
                    : "No access to saved notes"
                  : !write && !state.ask
                    ? "Private chat"
                    : data.read}
              </b>
              <p id="note">
                {!read
                  ? state.ask
                    ? "I can’t tell from this exchange. No saved notes were read."
                    : "Incognito can only use this exchange. Ask me to check."
                  : !write && !state.ask
                    ? "Ask me to check the existing preference. I won’t write new memories here."
                    : !state.ask
                      ? state.saved === state.choice
                        ? "Ask me again to read back the approved note."
                        : state.saved < 0
                          ? "I can use a preference once you approve it. Try asking me before saving."
                          : "I’ll keep using the last approved note until you confirm the change."
                      : hasAnswer
                        ? "I used your approved preference."
                        : "I have no approved language preference in this space."}
              </p>
              {hasAnswer && (
                <>
                  <button
                    className={s.cite}
                    aria-expanded={sourceOpen}
                    onClick={() => openSource(!sourceOpen)}
                  >
                    Source · revision {state.rev} {sourceOpen ? "−" : "+"}
                  </button>
                  {sourceOpen && (
                    <blockquote>
                      “I prefer {data.saved}.”
                      <small>Owner approved · coding space</small>
                    </blockquote>
                  )}
                </>
              )}
            </div>
          </div>
          <div className={s.status}>
            <span>{history}</span>
            <span>
              {read && state.saved >= 0
                ? "1 readable note"
                : "0 readable notes"}
            </span>
          </div>
        </StudioPanel>
        <div className={s.controls}>
          <h3>{demo.lab}</h3>
          <p>
            {session.guided
              ? (session.settings?.hint ?? demo.hint)
              : "Approve a language, then pick a different draft and ask again. Switch chat modes to test what ADA can read."}
          </p>
          {!session.guided && (
            <>
              <Choices
                label="Chat privacy"
                values={modes}
                current={mode}
                select={(i) => {
                  setMode(modes[i]);
                  openSource(false);
                  set({ ...state, ask: false });
                }}
              />
              <p className={s.hint}>
                {write
                  ? "Read and update approved memory."
                  : read
                    ? "Read existing memory without saving new facts."
                    : "Temporary chat with no saved context."}
              </p>
            </>
          )}
          {write && (
            <>
              <strong>Draft preference</strong>
              <Choices
                label="Draft preference"
                values={languages}
                current={languages[state.choice]}
                select={act}
              />
            </>
          )}
          <div className={s.actions}>
            {write && (
              <button
                className={s.secondary}
                disabled={state.saved === state.choice}
                onClick={() => act("save")}
              >
                Approve
              </button>
            )}
            <button className={s.primary} onClick={() => act("ask")}>
              Ask ADA
            </button>
            {write && (
              <button
                className={s.quiet}
                disabled={state.saved < 0}
                onClick={() => act("forget")}
              >
                Forget
              </button>
            )}
          </div>
          {session.guided && <Comparison session={session} />}
        </div>
      </div>
      <div className={s.base}>
        <ChallengeMode session={session} ready />
        <Share session={session} />
        <a href={source(library)}>Chat privacy ↗</a>
      </div>
    </>
  );
}

function Voice() {
  const [continuous, setContinuous] = useState(false);
  const [quiet, setQuiet] = useState(0);
  const [count, setCount] = useState(1);
  const [draft, setDraft] = useState<string>(fragments[0]);
  const [sent, send] = useState(false);
  const [stop, setStop] = useState(false);
  const recording = !stop && voiceState(quiet, continuous) === "Listening";
  return (
    <div className={s.split}>
      <StudioPanel title="Speech draft">
        <div className={s.chat}>
          <div className={s.wave} aria-hidden="true">
            {Array.from({ length: 42 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    (recording && i < 42 - quiet * 2
                      ? 10 +
                        Math.abs(Math.cos(i * 0.63) * Math.sin(i * 0.21)) * 86
                      : 6) + "%",
                }}
              />
            ))}
          </div>
          <b role="status">
            {sent
              ? "Sent in this example"
              : recording
                ? "Listening"
                : "Ready to review"}
          </b>
          {sent ? (
            <div className={s.bubble}>{draft}</div>
          ) : (
            <label>
              Transcript
              <textarea
                value={draft}
                readOnly={recording}
                maxLength={220}
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => setDraft(e.target.value)}
              />
            </label>
          )}
        </div>
        <div className={s.status}>
          <span>{quiet} s quiet</span>
          <span>{sent ? 1 : 0} messages sent</span>
        </div>
      </StudioPanel>
      <div className={s.controls}>
        <h3>Pause without sending</h3>
        <p>
          Try a five-second pause with the optional chat mic. Compare continuous
          mode, then stop, edit and send the example.
        </p>
        <Choices
          label="Recording mode"
          values={["Chat mic", "Continuous"]}
          current={continuous ? "Continuous" : "Chat mic"}
          disabled={sent}
          select={(i) => {
            setQuiet(0);
            setStop(false);
            setContinuous(!!i);
          }}
        />
        <label>
          Quiet interval · {quiet} s
          <input
            aria-label="Quiet seconds"
            type="range"
            min={0}
            max={15}
            value={quiet}
            disabled={stop || sent}
            onChange={(e) => setQuiet(e.target.valueAsNumber)}
          />
        </label>
        <p className={s.hint}>
          {continuous
            ? "Continuous capture stays open during this pause. Stop it when you finish."
            : "At " +
              voiceLimit +
              " seconds the chat mic stops. You can add to the same draft."}
        </p>
        <div className={s.actions}>
          {!sent && (
            <button
              className={s.secondary}
              disabled={count >= fragments.length}
              onClick={() => {
                setQuiet(0);
                setStop(false);
                setDraft(
                  (draft.trim() + " " + fragments[count]).trim().slice(0, 220),
                );
                setCount(count + 1);
              }}
            >
              Add phrase
            </button>
          )}
          {recording ? (
            <button className={s.primary} onClick={() => setStop(true)}>
              Stop
            </button>
          ) : (
            !sent && (
              <button
                disabled={!draft.trim()}
                className={s.primary}
                onClick={() => send(true)}
              >
                Send example
              </button>
            )
          )}
          {!sent && (
            <button
              onClick={() => {
                setDraft("");
                setCount(0);
                setStop(true);
              }}
            >
              Discard
            </button>
          )}
        </div>
        <a href={source(guide)}>On-device voice and Hello Ada ↗</a>
      </div>
    </div>
  );
}

function Study() {
  const [guess, pick] = useState("");
  const [revealed, reveal] = useState(false);
  const [changed, replace] = useState(false);
  const right = guess === answer;
  return (
    <div className={s.split}>
      <StudioPanel title="Study & practice">
        <div className={s.chat}>
          <span className={s.eyebrow}>Geometry · Source 01</span>
          <h3>
            {changed ? (
              "A triangle has 3 sides."
            ) : (
              <>
                A square has <mark>{revealed ? answer : "?"}</mark> sides.
              </>
            )}
          </h3>
          <p role="status">
            {changed
              ? "Card retired. The source no longer matches the recorded passage."
              : revealed
                ? (right ? "Correct. " : "Try again. ") +
                  "The original passage contains one exact match."
                : "Choose the missing number and reveal its source."}
          </p>
          {revealed && !changed && (
            <blockquote>
              “{lesson}”
              <small>
                Source span [{spanStart}, {spanEnd}) · zero-based characters
              </small>
            </blockquote>
          )}
        </div>
        <div className={s.status}>
          <span>Document v{changed ? 2 : 1}</span>
          <span>{changed ? 0 : 1} active cards</span>
        </div>
      </StudioPanel>
      <div className={s.controls}>
        <h3>What if the source changes?</h3>
        <p>
          Use the square lesson from ADA’s server test. A card points to a
          specific version of a passage. Change the document to see why that
          matters.
        </p>
        <Choices
          label="Number of sides"
          values={["3", "4", "5"]}
          current={guess}
          disabled={changed}
          select={(i) => {
            pick(String(i + 3));
            reveal(false);
          }}
        />
        <div className={s.actions}>
          <button
            className={s.primary}
            disabled={!guess || changed || revealed}
            onClick={() => reveal(true)}
          >
            Reveal source
          </button>
          <button
            className={s.secondary}
            disabled={changed}
            onClick={() => replace(true)}
          >
            Replace document
          </button>
        </div>
        <a href={source("docs/STUDY.md")}>Study and evidence checks ↗</a>
      </div>
    </div>
  );
}

function Recovery() {
  const [step, setStep] = useState(0),
    row = recovery[step];
  return (
    <div className={s.split}>
      <StudioPanel title="Request journal">
        <div className={s.chat}>
          <div className={s.bubble}>{garden[0].question}</div>
          <span className={s.eyebrow}>Request 01 · {row.code}</span>
          <h3 role="status">{row.title}</h3>
          {row.replies > 0 && <p>{garden[0].runs[0].answer}</p>}
          <div className={s.steps}>
            {recovery.map((item, i) => (
              <span key={item.code} data-lit={i <= step}>
                {["Reserve", "Timeout", "Retry", "Replay"][i]}
              </span>
            ))}
          </div>
        </div>
        <div className={s.status}>
          <span>Attempts · {row.calls}</span>
          <span>Saved replies · {row.replies}</span>
        </div>
      </StudioPanel>
      <div className={s.controls}>
        <h3>Recover a failed request</h3>
        <p>
          This walkthrough follows a real server test with a forced timeout and
          a deterministic provider.
        </p>
        <p>{row.note}</p>
        <div className={s.actions}>
          <button
            className={s.primary}
            onClick={() => setStep((step + 1) % recovery.length)}
          >
            {row.step} →
          </button>
        </div>
        <a href={source("tests/release_demo.py")}>Read the recovery test ↗</a>
      </div>
    </div>
  );
}

function Playground({ demo }: { demo: Demo }) {
  const experiment = useExperiment("memory");
  const session = experiment[2];
  const [scene, select] = useState(session.hasExperiment ? 1 : 0);
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <section
      id="demo"
      aria-label="Interactive ADA demo"
      tabIndex={-1}
      className={s.section}
    >
      <span className={s.eyebrow}>Interactive demo</span>
      <h2>Try ADA for yourself</h2>
      <p>
        {scene === 0
          ? "Replay six requests I ran through ADA’s retrieval service with fictional garden data. A test provider supplied the wording. ADA selected and checked the citations."
          : "This browser simulation uses fictional data. It never contacts a model, accesses your microphone or saves your input."}
      </p>
      <div className={s.lab}>
        <fieldset disabled={!ready} className={s.scenes}>
          <legend className="sr">ADA experiment</legend>
          <div className={s.switcher}>
            <Choices
              label="Choose a scenario"
              values={scenes}
              current={scenes[scene]}
              disabled={session.guided}
              select={select}
            >
              <button className="reset" onClick={() => session.start(false)}>
                Reset
              </button>
            </Choices>
          </div>
          {scene === 0 ? (
            <Garden />
          ) : scene === 1 ? (
            <Memory demo={demo} experiment={experiment} />
          ) : scene === 2 ? (
            <Voice />
          ) : scene === 3 ? (
            <Study />
          ) : (
            <Recovery />
          )}
          {scene !== 1 && (
            <div className={s.base}>
              <button
                className={s.secondary}
                onClick={() => session.start(true)}
              >
                Challenge
              </button>
              <p>
                Can you replace a preference without exposing a private draft?
              </p>
            </div>
          )}
        </fieldset>
        <noscript>
          Enable JavaScript to change the inputs. The screenshots and case study
          remain available.
        </noscript>
      </div>
    </section>
  );
}
export default function AdaLab({ demo }: { demo: Demo }) {
  return (
    <Sessions project={demo.project} preset={demo.preset}>
      <Playground demo={demo} />
    </Sessions>
  );
}
