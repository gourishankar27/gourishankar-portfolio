"use client";
import { useState } from "react";
import Image from "next/image";

import { useStory, CopyStep, type Story } from "./story";
const choices = [
  "Follows the tool",
  "Barely shifts sideways",
  "Direction is uncertain",
];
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
  story,
  failure,
  source,
}: {
  story: Story;
  failure: string[];
  source: string;
}) {
  const { index: step, move: jump, current, path } = useStory(story, "predict");
  const [guess, choose] = useState("");
  const steps = story.steps;
  const move = (i: number) => jump(steps[i].id);
  const last = step === steps.length - 1;
  const { id } = current;
  const plot = current.figure;

  return (
    <section
      className="contactStudy"
      id="contact-story"
      aria-labelledby="contact-title"
    >
      <span className="cap">Contact mechanics · Gazebo</span>
      <h2 id="contact-title">{story.title}</h2>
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
                ? steps.length - 1
                : Math.min(
                    steps.length - 1,
                    Math.max(0, step + (e.key === "ArrowRight" ? 1 : -1)),
                  );
          move(i);
          e.currentTarget.querySelectorAll("button")[i].focus();
        }}
      >
        {steps.map((name, i) => (
          <button
            key={name.id}
            onClick={() => move(i)}
            aria-current={step === i ? "step" : undefined}
          >
            {i + 1} · {name.title}
          </button>
        ))}
      </div>
      <div className="contactBody">
        <figure>
          {plot ? (
            <Image
              width={960}
              height={600}
              unoptimized
              src={plot}
              alt={current.description || ""}
            />
          ) : current.block === "slip" || current.block === "diagram" ? (
            <Diagram slip={current.block === "slip"} />
          ) : null}
          <figcaption>
            {plot ? (
              <a
                className="textlink"
                href={plot}
                target="_blank"
                rel="noreferrer"
              >
                Open original{" "}
                {id === "plot" ? "signed displacement plot" : "figure"} ↗
              </a>
            ) : current.block !== "text" ? (
              "Reconstructed top view · schematic only"
            ) : (
              ""
            )}
          </figcaption>
        </figure>
        <div className="contactCopy">
          <div aria-live="polite" aria-atomic="true">
            <h3>{current.question || current.title}</h3>
            {id === "slip" && guess && <p>Your prediction · {guess}</p>}
            <p>{current.text}</p>
            {["slip", "fixture", "plot"].includes(id) && (
              <p>{failure[["slip", "fixture", "plot"].indexOf(id)]}</p>
            )}
            {current.source && <a href={current.source}>Study source ↗</a>}
          </div>
          {id === "predict" && (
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
                move((step + 1) % steps.length);
              }}
            >
              {last
                ? "Start over"
                : (
                    {
                      predict: "Reveal result",
                      slip: "Try two posts",
                      fixture: "See confirmations",
                    } as Record<string, string>
                  )[id] || "Next step"}
            </button>
          </div>
          <CopyStep path={path()} />
        </div>
      </div>
    </section>
  );
}
