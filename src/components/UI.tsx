import type { ReactNode } from "react";
export function Heading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="heading">
      <p className="cap">{eyebrow}</p>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
export function Chips({ list }: { list?: string[] }) {
  return list?.length ? (
    <div className="chips">
      {list.map((x) => (
        <span key={x}>{x}</span>
      ))}
    </div>
  ) : null;
}
export function Entry({
  id,
  date,
  title,
  subtitle,
  children,
}: {
  id: string;
  date: ReactNode;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <article className="entry" id={id}>
      <div className="when">{date}</div>
      <div>
        <h2>{title}</h2>
        {subtitle && <h3>{subtitle}</h3>}
        {children}
      </div>
    </article>
  );
}
export function Bullets({ items }: { items?: string[] }) {
  return items?.length ? (
    <ul className="bullets">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  ) : null;
}
export function Schema({ value }: { value: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...value,
        }).replaceAll("<", "\\u003c"),
      }}
    />
  );
}
