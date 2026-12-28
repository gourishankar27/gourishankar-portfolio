import { getResume } from "@/approved/resumes";
import { CareerLinks } from "@/components/CareerLinks";
import { meta } from "@/lib/meta";
import { Heading, Entry, Chips } from "@/components/UI";
import { achievements } from "@/approved/achievements";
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
        .sort((a, b) => {
          const rank = (v: typeof a) =>
            (v as typeof a & { order?: number }).order ??
            (v.date ? 3000 - Number(v.date.slice(-4)) : 5000);
          return rank(a) - rank(b);
        })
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
            {a.link && (
              <a href={a.link} className="textlink">
                View supporting record ↗
              </a>
            )}
            {!a.link && /^(smart-india|national-innovation)/.test(a.id) && (
              <a className="textlink" href={getResume("robotics").pdfPath}>
                Listed in my robotics résumé · PDF ↗
              </a>
            )}
            {a.id.startsWith("ieee") && (
              <Link href="/publications" className="textlink">
                Read the abstract →
              </Link>
            )}
            <CareerLinks entry={a} />
          </Entry>
        ))}
    </div>
  );
}
