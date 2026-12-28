import { CareerLinks } from "@/components/CareerLinks";
import { meta } from "@/lib/meta";
import { experiences } from "@/approved/experience";
import { Heading, Entry, Bullets, Chips } from "@/components/UI";
import Link from "next/link";
export const metadata = meta(
  "/experience",
  "Experience",
  "Research at Arizona State University, engineering at Tata Advanced Systems and computer vision at Softnautics.",
);
export default function Experience() {
  return (
    <div className="wrap reading">
      <Heading eyebrow="Professional history" title="Experience" />
      <div className="links">
        <Link className="textlink" href="/about?resume=robotics#resume">
          Robotics résumé →
        </Link>
        <Link className="textlink" href="/about?resume=ai#resume">
          AI résumé →
        </Link>
        <Link className="textlink" href="/about#contact">
          Contact →
        </Link>
      </div>
      {experiences.map((e) => (
        <Entry
          key={e.id}
          id={e.id}
          date={e.period}
          title={e.role}
          subtitle={e.company + " · " + e.location}
        >
          <p>{e.description}</p>
          <p className="outcome">
            {e.bullets
              ?.filter((b, i) =>
                e.id === "tata-advanced-systems"
                  ? /six-engineer|75%/.test(b)
                  : i === 0,
              )
              .join(" ")}
          </p>
          <details className="record">
            <summary>Responsibilities and results</summary>
            <Bullets
              items={e.bullets?.filter((b, i) =>
                e.id === "tata-advanced-systems"
                  ? !/six-engineer|75%/.test(b)
                  : i !== 0,
              )}
            />
          </details>
          <Chips list={e.tech} />
          {e.id === "asu-research-assistant-nasa-alphacore" && (
            <Link
              href="/projects/event-based-star-tracking"
              className="textlink"
            >
              Try the star tracker →
            </Link>
          )}
          {e.id === "softnautics-intern" && (
            <Link href="/projects/automated-goalie" className="textlink">
              Independent project · computer vision →
            </Link>
          )}
          {e.id === "tata-advanced-systems" && (
            <Link
              href="/projects/mission-x-citycar#monitoring"
              className="textlink"
            >
              Independent project · telemetry →
            </Link>
          )}
          <CareerLinks entry={e} />
        </Entry>
      ))}
    </div>
  );
}
