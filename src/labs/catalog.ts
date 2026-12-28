import type { Model } from "./models";
export interface Demo {
  access?: string;
  preset?: string;
  drive?: import("@/lib/mecanum").DriveCopy;
  project?: string;
  template?: string;
  art?: string;
  customEvidence?: import("@/lib/facets").ProjectProof;
  model: Model;
  color: string;
  skill: string;
  title: string;
  area: string;
  cat: string;
  date: string;
  skills: string[];
  pitch: string;
  lab: string;
  hint: string;
  limit: string;
  contribution: string;
  result: string;
}
import registry from "@/snapshot/catalog.json";
import home from "@/snapshot/home.json";
export const catalog = registry as Record<string, Demo>;
export type ProjectId = keyof typeof catalog;
export function demoFor(id: string) {
  if (!Object.hasOwn(catalog, id))
    throw new Error("Missing demonstration for " + id);
  return catalog[id as ProjectId];
}
export const featured = home.featured;
