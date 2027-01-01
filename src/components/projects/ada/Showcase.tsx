"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Clients } from "./Clients";
import type { Demo } from "@/labs/catalog";
import AdaLab from "./Lab";
import { Engineering } from "./Engineering";
import {
  chapters,
  directory,
  galleryTest,
  groups,
  repository,
  source,
  windows,
} from "./directory";
import s from "./ada.module.css";

export default function Showcase({ demo }: { demo: Demo }) {
  return (
    <>
      <AdaHero title={demo.title} />
      <AdaLab demo={demo} />
      <AdaGallery />
      <Engineering />
    </>
  );
}

function Play() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17">
      <path fill="currentColor" d="M4 2v16l14-8z" />
    </svg>
  );
}

function Film() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [part, setPart] = useState(0);
  const [error, setError] = useState(false);
  function watch(time: number) {
    const el = video.current!;
    if (!el.src) el.src = new URL("./media/tour.mp4", import.meta.url).href;
    if (!dialog.current!.open) dialog.current!.showModal();
    el.currentTime = time;
    void el.play().catch(() => {
      if (el.error) setError(true);
    });
  }
  return (
    <>
      <button className={s.primary} onClick={() => watch(0)}>
        <Play /> Watch ADA <span>0:42</span>
      </button>
      <dialog
        className={s.dialog}
        ref={dialog}
        aria-labelledby="tour-title"
        onClose={() => video.current?.pause()}
      >
        <div className={s.dialogHeader}>
          <h2 id="tour-title">ADA on Android</h2>
          <button
            className={s.close}
            onClick={() => dialog.current?.close()}
            aria-label="Close recording"
          >
            ×
          </button>
        </div>
        <div className={s.film}>
          <video
            ref={video}
            aria-label="ADA Android emulator walkthrough with fictional garden data"
            controls
            muted
            playsInline
            preload="none"
            onError={() => setError(true)}
            onTimeUpdate={(e) =>
              setPart(
                Math.max(
                  0,
                  chapters.findLastIndex(
                    ([at]) => at <= e.currentTarget.currentTime,
                  ),
                ),
              )
            }
          />
          <div className={s.timeline}>
            <p>Silent screen recording · Android emulator · fictional data</p>
            {error && (
              <p role="alert">
                This browser could not play the video. Close the player to
                browse the same screens below.
              </p>
            )}
            {chapters.map(([time, name, text], i) => (
              <button
                key={name}
                aria-current={i === part ? "step" : undefined}
                onClick={() => watch(time)}
              >
                <span>0:{String(Math.floor(time)).padStart(2, "0")}</span>
                <span>
                  <b>{name}</b>
                  <small>{text}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}

export function AdaHero({ title }: { title: string }) {
  return (
    <div className={s.hero}>
      <div className={s.intro}>
        <span className={s.eyebrow}>ADA &nbsp; / &nbsp; Android + Windows</span>
        <h1>{title}</h1>
        <p>
          I built ADA to pick up a conversation on another device, show where an
          answer came from and let me decide what it remembers.
        </p>
        <div className={s.actions}>
          <Film />
          <a href="#demo" className={s.secondary}>
            Try the demo ↓
          </a>
        </div>
        <div className={s.links}>
          <a href="#ada-screens">Browse app screens ↓</a>
          <a href={repository}>GitHub ↗</a>
        </div>
      </div>
      <a href="#ada-screens" className={s.pair}>
        <Clients />
        <span>Native app views · fictional garden project</span>
      </a>
    </div>
  );
}

export function AdaGallery() {
  const [group, setGroup] = useState<(typeof groups)[number]>("Android");
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const q = query.trim().toLowerCase();
  const rows = directory.filter((x) =>
    q
      ? [x.title, x.group, x.text].join(" ").toLowerCase().includes(q)
      : x.group === group,
  );
  const entry = rows[index];
  const desktop = entry?.group === "Windows";
  const wide = desktop && entry.key !== "winQuick";
  function change(i: number) {
    setIndex((i + rows.length) % rows.length);
  }
  function show(g: typeof group) {
    setGroup(g);
    setIndex(0);
    setQuery("");
  }
  return (
    <section
      id="ada-screens"
      className={s.section}
      aria-labelledby="screens-title"
    >
      <span className={s.eyebrow}>Interface gallery</span>
      <h2 id="screens-title">Inside the two apps</h2>
      <p>
        Browse the Android home screens, all 30 Explore entries and the Windows
        client. I used fictional conversations for these captures. Some features
        require permission, a provider or extra setup.
      </p>
      <div className={s.library}>
        <div className={s.filters}>
          <div className={s.pills} role="group" aria-label="Filter app screens">
            {groups.map((g) => (
              <button
                key={g}
                aria-pressed={!q && group === g}
                onClick={() => show(g)}
              >
                {g}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            aria-label="Search app screens"
            placeholder="Find a screen, e.g. quiz or calendar"
            maxLength={60}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
          />
        </div>
        {entry ? (
          <div className={s.gallery}>
            <div className={s.list} role="group" aria-label="Available screens">
              {rows.map((x, i) => (
                <button
                  key={x.title}
                  aria-pressed={i === index}
                  onClick={() => setIndex(i)}
                >
                  {x.title}
                  <span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
            <div className={s.screen}>
              <button
                onClick={() => dialog.current?.showModal()}
                aria-label={"Enlarge " + entry.title}
              >
                <Image
                  key={entry.key}
                  src={entry.image}
                  unoptimized
                  alt={
                    entry.title +
                    " in ADA for " +
                    (desktop ? "Windows" : "Android")
                  }
                />
                <span>＋ Enlarge</span>
              </button>
            </div>
            <div className={s.caption}>
              <div aria-live="polite" aria-atomic="true">
                <span className={s.eyebrow}>
                  {desktop ? "Windows · WPF" : "Android · Compose"}
                </span>
                <h3>{entry.title}</h3>
                <p>{entry.text}</p>
                <small>
                  {desktop
                    ? "Native Windows view with fictional records."
                    : "Captured in the Android emulator."}
                </small>
                <a href={source(entry.doc)}>Read the implementation notes ↗</a>
              </div>
              <div className={s.pager}>
                <button
                  aria-label="Previous screen"
                  onClick={() => change(index - 1)}
                >
                  ←
                </button>
                <span>
                  {index + 1} / {rows.length}
                </span>
                <button
                  aria-label="Next screen"
                  onClick={() => change(index + 1)}
                >
                  →
                </button>
              </div>
            </div>
            <dialog
              className={s.zoom}
              ref={dialog}
              aria-label={entry.title + " screenshot"}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  change(index + (e.key === "ArrowLeft" ? -1 : 1));
                }
              }}
            >
              <div className={s.dialogHeader}>
                <strong>{entry.title}</strong>
                <button
                  className={s.close}
                  aria-label="Close screenshot"
                  onClick={() => dialog.current?.close()}
                >
                  ×
                </button>
              </div>
              <a
                href={entry.image.src}
                aria-label="Open full resolution screenshot"
              >
                <Image
                  key={entry.key}
                  className={wide ? s.wide : s.tall}
                  src={entry.image}
                  alt={entry.text}
                  unoptimized
                />
              </a>
            </dialog>
          </div>
        ) : (
          <p className={s.empty} role="status">
            No screen matched.{" "}
            <button onClick={() => show("Android")}>Clear search</button>
          </p>
        )}
      </div>
      <noscript>
        <p>
          Open individual captures below. Enable JavaScript for the interactive
          tour.
        </p>
        <div className={s.links}>
          {directory.map((x) => (
            <a key={x.title} href={x.image.src}>
              {x.title}
            </a>
          ))}
        </div>
      </noscript>
      <div className={s.links}>
        <a href={source(galleryTest)}>Android gallery test ↗</a>
        <a href={source(windows)}>Windows client ↗</a>
      </div>
    </section>
  );
}
