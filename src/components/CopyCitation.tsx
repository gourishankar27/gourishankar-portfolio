"use client";
import { useState } from "react";
export function CopyCitation({ value }: { value: string }) {
  const [status, set] = useState("");
  return (
    <>
      <button
        className="secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            set("Copied BibTeX");
          } catch {
            set("Select and copy the citation below.");
          }
        }}
      >
        Copy citation
      </button>{" "}
      <span role="status">{status}</span>
      <pre tabIndex={0}>{value}</pre>
    </>
  );
}
