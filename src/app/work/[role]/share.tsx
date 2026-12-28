"use client";
import { useState } from "react";
export function ShareProfile() {
  const [result, set] = useState("");
  return (
    <>
      <button
        className="secondary"
        onClick={async () => {
          const url = location.origin + location.pathname;
          try {
            await navigator.clipboard.writeText(url);
            set("Link copied");
          } catch {
            set(url);
          }
        }}
      >
        Copy link
      </button>
      <button className="textlink" onClick={() => window.print()}>
        Print
      </button>
      <span role="status">{result}</span>
    </>
  );
}
