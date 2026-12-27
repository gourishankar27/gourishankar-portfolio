import type { Resume, ResumeId } from "@/types/resume";

export const resumeSectionHref = "/about#resume";

import snapshot from "../snapshot/resumes.json";
export const resumes = snapshot as Resume[];

export function getResume(value?: string | string[]): Resume {
  const id = Array.isArray(value) ? value[0] : value;
  return resumes.find((resume) => resume.id === id) ?? resumes[0];
}

export function resumeSelectionHref(id: ResumeId): string {
  return `/about?resume=${id}#resume`;
}
