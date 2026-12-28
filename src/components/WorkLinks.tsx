import Link from "next/link";
import { getResume } from "@/approved/resumes";
export function WorkLinks({ compact = false }: { compact?: boolean }) {
  return (
    <nav
      className={compact ? "workPaths compact" : "wrap workPaths"}
      aria-label="Selected work and résumés"
    >
      {["robotics", "ai"].map((role) => {
        const resume = getResume(role),
          ai = role === "ai";
        return (
          <div key={role}>
            <Link prefetch={false} href={"/work/" + role}>
              View {ai ? "applied AI" : "robotics"} work{" "}
              <span aria-hidden>↗</span>
            </Link>
            <a download={resume.downloadFilename} href={resume.pdfPath}>
              {ai ? "AI" : "Robotics"} résumé <span>PDF ↓</span>
            </a>
          </div>
        );
      })}
    </nav>
  );
}
