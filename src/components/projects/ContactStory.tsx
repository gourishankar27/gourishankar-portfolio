"use client";
import { useState } from "react";
import Image from "next/image";

const steps = ["Predict", "Inspect slip", "Change fixture", "Read the plot"];
const choices = [
  "Follows the tool",
  "Barely shifts sideways",
  "Direction is uncertain",
];
const folder = "/projects/vision-guided-diff-physics/";
const plot = folder + "phase6a1-lateral-confirmation.svg";
function Diagram({ slip }: { slip: boolean }) {
  return (
    <svg
      viewBox="0 0 480 310"
      role="img"
      aria-label={
        slip
          ? "The tool slides along the cube face. The cube barely moves sideways."
          : "Top view of a tool touching one face of a cube. The tool is commanded diagonally."
      }
    >
      <defs>
        <pattern
          id="labGrid"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r="1" fill="#355365" />
        </pattern>
        <marker
          id="tip"
          markerWidth="7"
          markerHeight="7"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0 0L6 3L0 6z" fill="#ffc880" />
        </marker>
      </defs>
      <rect width="480" height="310" fill="url(#labGrid)" />
      <g fontFamily="Mono, monospace" fontSize="15">
        <rect
          x="249"
          y="83"
          width="139"
          height="139"
          rx="4"
          fill="#163c44"
          stroke="#9de5d7"
          strokeWidth="2"
        />
        <text x="318" y="158" textAnchor="middle" fill="#bcf3eb">
          Cube
        </text>
        <rect
          x="58"
          y="171"
          width="171"
          height="24"
          rx="10"
          fill="#3e5975"
          stroke="#c1d7eb"
        />
        <circle
          cx="222"
          cy="183"
          r="26"
          fill="#24374e"
          stroke="#ccd8ed"
          strokeWidth="2"
        />
        <circle cx="249" cy="183" r="5" fill="#ffc880" />
        <text x="75" y="188" fill="white">
          Tool
        </text>
        {slip ? (
          <>
            <path
              d="M222 148V65"
              stroke="#ffc880"
              strokeWidth="3"
              markerEnd="url(#tip)"
            />
            <text x="104" y="93" fill="#ffc880">
              Tool slip
            </text>
            <path
              d="M248 174V83"
              stroke="#ffc880"
              strokeDasharray="3 5"
              strokeWidth="3"
            />
          </>
        ) : (
          <>
            <path
              d="M131 156L214 64"
              stroke="#ffc880"
              strokeWidth="3"
              markerEnd="url(#tip)"
            />
            <text x="53" y="80" fill="#ffc880">
              Command
            </text>
          </>
        )}
        <path d="M249 193v55h-54" stroke="#ffc880" fill="none" />
        <text x="62" y="254" fill="#ffc880">
          Contact face
        </text>
      </g>
    </svg>
  );
}
export function ContactStory({
  failure,
  source,
}: {
  failure: string[];
  source: string;
}) {
  const [step, move] = useState(0),
    [guess, choose] = useState("");
  const last = step === 3;
  return (
    <section
      className="contactStudy"
      id="contact-story"
      aria-labelledby="contact-title"
    >
      <span className="cap">Contact mechanics · Gazebo</span>
      <h2 id="contact-title">What made the tool slip?</h2>
      <div
        role="group"
        aria-label="Contact story steps"
        className="steps"
        onKeyDown={(e) => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
            return;
          e.preventDefault();
          const i =
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? 3
                : Math.min(
                    3,
                    Math.max(0, step + (e.key === "ArrowRight" ? 1 : -1)),
                  );
          move(i);
          e.currentTarget.querySelectorAll("button")[i].focus();
        }}
      >
        {steps.map((name, i) => (
          <button
            key={name}
            onClick={() => move(i)}
            aria-current={step === i ? "step" : undefined}
          >
            {i + 1} · {name}
          </button>
        ))}
      </div>
      <div className="contactBody">
        <figure>
          {step < 2 ? (
            <Diagram slip={step === 1} />
          ) : last ? (
            <Image
              width={960}
              height={600}
              src={plot}
              unoptimized
              alt="Signed lateral displacement, eight confirmations using mirrored fixtures. Both directions cleared the three millimetre threshold."
            />
          ) : (
            <Image
              width={960}
              height={600}
              unoptimized
              src={folder + "gazebo-contact.webp"}
              alt="Gazebo view of the Panda using two cylindrical posts to contact a cube"
            />
          )}
          <figcaption>
            {step < 2 ? (
              "Reconstructed top view · schematic only"
            ) : last ? (
              <a
                className="textlink"
                href={plot}
                target="_blank"
                rel="noreferrer"
              >
                Open original signed displacement plot ↗
              </a>
            ) : (
              "Gazebo frame · corrected two-post fixture"
            )}
          </figcaption>
        </figure>
        <div className="contactCopy">
          <div aria-live="polite" aria-atomic="true">
            {step === 0 ? (
              <>
                <h3>Which way will the cube move?</h3>
                <p>
                  The arm can reach its goal. Its tool touches just one face.
                  What happens when the command also asks for sideways motion?
                </p>
              </>
            ) : step === 1 ? (
              <>
                <h3>The tool moved along the face</h3>
                {guess && <p>Your prediction · {guess}</p>}
                <p>{failure[0]}</p>
                <p>
                  Across 20 pushes, motion along the face let the tool slide
                  past the cube. The commanded path alone could not establish
                  lateral control.
                </p>
              </>
            ) : step === 2 ? (
              <>
                <h3>Give the tool a second face to push</h3>
                <p>{failure[1]}</p>
                <p>
                  I switched to two cylindrical posts. The second post can push
                  against the side of the cube. Each direction used a mirrored
                  fixture.
                </p>
              </>
            ) : (
              <>
                <h3>Eight fresh confirmations</h3>
                <p>{failure[2]}</p>
                <p>
                  The signs mark opposite directions. Geometry v4 covered two
                  starts with one cube, material and mass. Would different
                  contact conditions increase slip or yaw? Can the same fixture
                  work in both directions?
                </p>
              </>
            )}
          </div>
          {!step && (
            <div
              className="choices"
              role="group"
              aria-label="Predict the motion"
            >
              {choices.map((c) => (
                <button
                  key={c}
                  aria-pressed={guess === c}
                  onClick={() => choose(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          {last && (
            <div className="proofLinks">
              <a href="#controllability">Method ↓</a>
              <a href={source}>Validation record ↗</a>
              <a href="/about?resume=robotics#resume">Robotics résumé →</a>
            </div>
          )}
          <div className="actions">
            <button
              className="secondary"
              disabled={step === 0}
              onClick={() => move(step - 1)}
            >
              Back
            </button>
            <button
              className="primary"
              onClick={() => {
                if (last) choose("");
                move((step + 1) % 4);
              }}
            >
              {
                [
                  "Reveal result",
                  "Try two posts",
                  "See confirmations",
                  "Start over",
                ][step]
              }
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
