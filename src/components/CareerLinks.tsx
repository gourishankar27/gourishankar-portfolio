import Link from "next/link";
import { demoFor } from "@/labs/catalog";
export function CareerLinks({ entry }: { entry: object }) {
  const v = entry as { projects?: string[]; document?: string };
  return (
    <>
      {v.projects?.map((id) => (
        <Link className="textlink" href={"/projects/" + id} key={id}>
          {demoFor(id).title} →{" "}
        </Link>
      ))}
      {v.document && (
        <a href={v.document} className="textlink">
          Supporting document →
        </a>
      )}
    </>
  );
}
