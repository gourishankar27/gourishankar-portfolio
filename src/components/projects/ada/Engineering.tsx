import { source, android, repository } from "./directory";
import s from "./ada.module.css";

const checks = [
  [
    "Isolation",
    "The fixture refused a remote provider and blocked outbound Python network calls.",
  ],
  [
    "Coaching",
    "After a rejected step, the coach asked a question and preserved the goal.",
  ],
  ["Refusal", "Choosing “not today” suppressed the next offer."],
  [
    "Evidence",
    "The square lesson returned the exact uploaded sentence and matching chunk hash.",
  ],
  [
    "Calendar",
    "The fake transport received one read. Replay was refused and the result marker was absent from the SQLite dump.",
  ],
  [
    "Recovery",
    "An injected timeout returned 502. The same request succeeded on attempt two and returned the identical result on replay.",
  ],
  [
    "Privacy",
    "Public mode prevented an unsolicited spoken opener. Turning outreach off kept it disabled.",
  ],
  [
    "Deletion",
    "A reviewed purge removed coaching history while preserving the original goal.",
  ],
  [
    "Restore",
    "The encrypted fixture restored unrelated data and kept a previously erased owner out.",
  ],
  [
    "Cleanup",
    "The tour removed its temporary databases, files, test credentials and archive.",
  ],
];

export function Engineering() {
  return (
    <section className={s.section} aria-labelledby="ada-evidence">
      <span className={s.eyebrow}>Engineering evidence</span>
      <h2 id="ada-evidence">What runs behind the conversation</h2>
      <p>
        I built the Kotlin and Windows clients around one authenticated Python
        service. The host checks permissions, selects evidence and stores the
        completed answer. Each client can reconnect without choosing a new
        source for an old reply.
      </p>
      <div className={s.results}>
        <div>
          <strong>30</strong>
          <b>Android Explore entries</b>
          <p>
            All six Android gallery tests passed, including a check that an
            unavailable feature stays closed.
          </p>
          <a href={source(android)}>Explore directory ↗</a>
        </div>
        <div>
          <strong>289</strong>
          <b>API paths</b>
          <p>
            The v1.1.0 OpenAPI file describes 425 schemas. These counts describe
            the contract’s size.
          </p>
          <a href={source("contracts/openapi.json")}>API contract ↗</a>
        </div>
        <div>
          <strong>10 / 10</strong>
          <b>Server tour checks</b>
          <p>
            I ran the actual handlers with a deterministic provider and
            simulated Google services.
          </p>
          <a href={source("tests/release_demo.py")}>Server scenarios ↗</a>
        </div>
      </div>
      <details className={s.log}>
        <summary>Inspect all ten checks</summary>
        <dl>
          {checks.map(([key, text]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </details>
      <p className={s.note}>
        The host can run Ollama locally or send prompts and selected personal
        context to the optional ASU provider. This demonstration uses neither.
        Model quality, real account access and physical voice reliability
        require separate testing. The desk simulator is a separate experiment.
      </p>
      <div className={s.links}>
        <a href={source("docs/ARCHITECTURE.md")}>Current architecture ↗</a>
        <a href={source("docs/ASU.md")}>Provider settings ↗</a>
        <a href={source("apps/desk-simulator/README.md")}>Virtual desk ↗</a>
        <a href={repository + "/tree/7f91faabf2ee88b66bc85c47248d947cdbe90ffd"}>
          Source build · 7f91faa ↗
        </a>
      </div>
    </section>
  );
}
