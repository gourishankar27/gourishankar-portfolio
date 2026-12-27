import { meta } from "@/lib/meta";
import { Heading, Entry, Chips } from "@/components/UI";
import { achievements } from "@/data/achievements";
import Link from "next/link";
export const metadata = meta(
  "/achievements",
  "Achievements",
  "Engineering awards, competitions, IEEE research and technical certifications in Qt and machine learning.",
);
export default function Achievements() {
  return (
    <div className="wrap reading">
      <Heading eyebrow="Recognition" title="Achievements" />
      {[...achievements]
        .sort(
          (a, b) =>
            Number(b.date?.slice(-4) ?? 0) - Number(a.date?.slice(-4) ?? 0),
        )
        .map((a) => (
          <Entry
            key={a.id}
            id={a.id}
            date={a.date ?? "Training"}
            title={a.title}
            subtitle={a.issuer}
          >
            <p>{a.description}</p>
            <Chips list={a.tags} />
            {a.id.startsWith("ieee") && (
              <Link href="/publications" className="textlink">
                Read the abstract →
              </Link>
            )}
          </Entry>
        ))}
    </div>
  );
}
