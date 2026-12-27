import Link from "next/link";
import { Heading } from "@/components/UI";
export default function Missing() {
  return (
    <div className="wrap reading">
      <Heading title="Page not found" eyebrow="404">
        This address doesn’t match a published page.
      </Heading>
      <Link href="/projects" className="primary">
        Explore projects
      </Link>
    </div>
  );
}
