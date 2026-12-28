"use client";
import { useSyncExternalStore, useState } from "react";
export type Story = {
  id: string;
  title: string;
  project: string;
  steps: Step[];
};
export type Step = {
  id: string;
  title: string;
  block: string;
  text: string;
  question?: string;
  source?: string;
  figure?: string;
  description?: string;
};
const subscribe = (fn: () => void) => {
  window.addEventListener("popstate", fn);
  window.addEventListener("storychange", fn);
  return () => {
    window.removeEventListener("popstate", fn);
    window.removeEventListener("storychange", fn);
  };
};
export function useStory(story: Story, initial: string) {
  const params = new URLSearchParams(
    useSyncExternalStore(
      subscribe,
      () => location.search,
      () => "",
    ),
  );
  const get = (name: string) =>
    params.getAll(name).length === 1 ? params.get(name) : null;
  const current =
    story.steps.find((s) => s.id === get("step")) ||
    story.steps.find((s) => s.id === initial) ||
    story.steps[0];
  const index = story.steps.indexOf(current);
  const size =
    ["1", "2", "4", "8", "12", "all"].find((x) => x === get("size")) || "8";
  function path(step = current.id, n = size) {
    const qs = new URLSearchParams({ step });
    if (story.id === "investigation") qs.set("size", n);
    return "/projects/" + story.project + "?" + qs.toString() + "#" + story.id;
  }
  function move(step: string, n = size) {
    const url = new URL(path(step, n), location.origin);
    for (const name of ["exp", "version", "selected"]) {
      const v = get(name);
      if (v) url.searchParams.set(name, v);
    }
    if (url.href !== location.href) history.pushState(null, "", url);
    window.dispatchEvent(new Event("storychange"));
  }
  return { current, index, size, move, path };
}
export function CopyStep({ path }: { path: string }) {
  const [message, set] = useState("");
  return (
    <div className="actions">
      <button
        className="secondary"
        onClick={async () => {
          const url = new URL(
            path,
            new URLSearchParams(location.search).has("version")
              ? "https://www.gshankar.me"
              : location.origin,
          ).href;
          try {
            await navigator.clipboard.writeText(url);
            set("Link copied");
          } catch {
            set(url);
          }
        }}
      >
        Copy step link
      </button>
      <small role="status" style={{ overflowWrap: "anywhere" }}>
        {message}
      </small>
    </div>
  );
}
