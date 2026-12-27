import { useState } from "react";
import type { Fields } from "../model";
export const human = (s: string) =>
  s.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (x) => x.toUpperCase());
export type Update = (v: Fields) => void;
export function Field({
  name,
  v,
  set,
}: {
  name: string;
  v: unknown;
  set: (x: unknown) => void;
}) {
  const title = human(name);
  const [text, change] = useState<string>();
  if (typeof v === "boolean")
    return (
      <label>
        <input
          type="checkbox"
          checked={v}
          onChange={(e) => set(e.target.checked)}
        />
        {title}
      </label>
    );
  if (typeof v === "number")
    return (
      <label>
        {title}
        <input
          type="number"
          step="any"
          value={text ?? String(v)}
          onChange={(e) => {
            change(e.target.value);
            set(e.target.valueAsNumber);
          }}
        />
      </label>
    );
  if (Array.isArray(v)) {
    if (!v.length && ["links", "media", "metrics", "sections"].includes(name))
      return (
        <button
          onClick={() =>
            set([
              (
                {
                  links: { label: "", href: "", type: "docs" },
                  media: { type: "image", src: "", alt: "" },
                  metrics: { label: "", value: "" },
                  sections: { id: "", title: "", paragraphs: [] },
                } as Fields
              )[name],
            ])
          }
        >
          Add {title}
        </button>
      );
    if (v.every((x) => typeof x === "string" || typeof x === "number"))
      return (
        <label>
          {title} <small>One entry per line</small>
          <textarea
            rows={Math.min(9, v.length + 1)}
            value={text ?? v.join("\n")}
            onChange={(e) => {
              const a = e.target.value;
              change(a);
              const lines = a.split("\n").filter(Boolean);
              set(
                typeof v[0] === "number" || name === "walls"
                  ? lines.map(Number)
                  : lines,
              );
            }}
          />
        </label>
      );
    return (
      <details>
        <summary>
          {title} · {v.length}
        </summary>
        {v.map((x, i) => (
          <fieldset key={i}>
            <legend>{x.title || x.label || i + 1}</legend>
            <Form
              data={x}
              update={(a) => set(v.map((y, j) => (i === j ? a : y)))}
            />
            <button
              onClick={() =>
                confirm("Remove this entry?") &&
                set(v.filter((_, j) => j !== i))
              }
            >
              Remove entry
            </button>
          </fieldset>
        ))}
        <button onClick={() => set([...v, structuredClone(v.at(-1))])}>
          Add {title}
        </button>
      </details>
    );
  }
  if (v && typeof v === "object")
    return (
      <fieldset>
        <legend>{title}</legend>
        <Form data={v as Fields} update={set} />
      </fieldset>
    );
  const value = String(v ?? "");
  return (
    <label>
      {title}
      {value.length > 65 ||
      ["summary", "answer", "body", "intro", "bio", "description"].includes(
        name,
      ) ? (
        <textarea
          value={value}
          rows={name === "body" ? 20 : 4}
          onChange={(e) => set(e.target.value)}
        />
      ) : (
        <input
          type={/^#[\da-f]{6}$/i.test(value) ? "color" : "text"}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
      )}
    </label>
  );
}
export function Form({
  data,
  update,
  omit = [],
}: {
  data: Fields;
  update: Update;
  omit?: string[];
}) {
  return Object.entries(data)
    .filter(([k]) => !omit.includes(k))
    .map(([k, v]) => (
      <Field key={k} name={k} v={v} set={(x) => update({ ...data, [k]: x })} />
    ));
}
