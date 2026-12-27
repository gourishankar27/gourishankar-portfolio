"use client";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Orbit, Lens } from "../Art";
import { routes } from "@/lib/meta";
import { lookup, type Answer } from "@/lib/search";
import records from "@/data/answers.json";

export function Header({ notes }: { notes: Answer[] }) {
  const index = [...records, ...notes];

  const path = usePathname(),
    [open, menu] = useState(false),
    [query, ask] = useState("");
  const trigger = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    question = useRef<HTMLInputElement>(null);
  function search() {
    menu(false);
    dialog.current?.showModal();
    question.current?.focus();
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape" && dialog.current?.open) {
        e.preventDefault();
        dialog.current.close();
        return;
      }
      if (e.key === "Escape" && open) {
        menu(false);
        trigger.current?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search();
      }
    }
    function outside(e: Event) {
      if (!(e.target as Element).closest(".mast")) menu(false);
    }
    window.addEventListener("portfolio-search", search);
    document.addEventListener("keydown", keys);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("portfolio-search", search);
      document.removeEventListener("keydown", keys);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  const answers = lookup(query, index);
  return (
    <>
      <header
        className="mast"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) menu(false);
        }}
      >
        <div className="wrap bar">
          <Link
            prefetch={false}
            href="/"
            className="brand"
            onClick={() => menu(false)}
          >
            <Orbit />G Shankar
          </Link>
          <div className="tools">
            <button
              className="icon finder"
              aria-label="Search portfolio"
              aria-haspopup="dialog"
              onClick={search}
            >
              <Lens />
            </button>
            <button
              id="menu"
              ref={trigger}
              aria-controls="nav"
              aria-expanded={open}
              onClick={() => menu(!open)}
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
          <nav id="nav" aria-label="Portfolio" className={open ? "open" : ""}>
            {routes.map(([label, url]) => (
              <Link
                prefetch={false}
                key={url}
                href={url}
                aria-current={
                  path === url ||
                  path.startsWith(url + "/") ||
                  (url === "/publications" && (path.startsWith("/articles/")||path==="/journal"))
                    ? "page"
                    : undefined
                }
                onClick={() => menu(false)}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <noscript>
          <div className="wrap fallback-nav">
            {routes.map(([label, url]) => (
              <Link key={url} href={url}>
                {label}
              </Link>
            ))}
          </div>
        </noscript>
      </header>
      <dialog
        ref={dialog}
        aria-labelledby="searchTitle"
        onClose={() => ask("")}
      >
        <form method="dialog">
          <button aria-label="Close search">Close</button>
        </form>
        <h2 id="searchTitle">Ask about my work</h2>
        <p>
          Search public portfolio notes on this device. Your question stays
          here.
        </p>
        <form
          id="searchForm"
          onSubmit={(e) => {
            e.preventDefault();
            dialog.current
              ?.querySelector<HTMLAnchorElement>("#answers a")
              ?.focus();
          }}
        >
          <input
            ref={question}
            maxLength={220}
            type="search"
            autoComplete="off"
            placeholder="Where have you used ROS 2?"
            aria-label="Question"
            value={query}
            onChange={(e) => ask(e.target.value)}
            required
          />
          <button className="primary">Search</button>
        </form>
        <div className="options">
          {[
            "Star tracking",
            "ROS 2",
            "AI resume",
            "Drone",
            "Goalie",
            "Forecasting",
          ].map((x) => (
            <button
              key={x}
              onClick={() => {
                ask(x);
                question.current?.focus();
              }}
            >
              {x}
            </button>
          ))}
          {query && (
            <button
              onClick={() => {
                ask("");
                question.current?.focus();
              }}
            >
              Clear
            </button>
          )}
        </div>
        <div
          aria-live="polite"
          id="answers"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) dialog.current?.close();
          }}
        >
          {answers.map((a) => (
            <div key={a.id}>
              <p>{a.answer}</p>
              <Link prefetch={false} href={a.source} className="textlink">
                {a.label} →
              </Link>
            </div>
          ))}
          {query && !answers.length && (
            <p>
              No match in the public notes. Try a project name or{" "}
              <Link prefetch={false} className="textlink" href="/about#contact">
                contact me
              </Link>
              .
            </p>
          )}
          <Link className="textlink" prefetch={false} href="/projects">
            All projects
          </Link>
        </div>
      </dialog>
    </>
  );
}
