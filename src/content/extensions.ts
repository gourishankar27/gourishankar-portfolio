import snapshot from "@/snapshot/extensions.json";
import type { Series } from "./Charts";
type Snapshot = {
  measurements: {
    id: string;
    project: string;
    name: string;
    denominator?: number;
    method?: string;
    revision?: string;
    value: number;
    unit: string;
    source: string;
    classification: string;
    definition: string;
    limitations: string;
    conditions: string;
  }[];
  datasets: Series[];
  presets: {
    id: string;
    name: string;
    project: string;
    description: string;
    token: string;
  }[];
  links: {
    slug: string;
    preset?: string;
    dataset?: string;
    related?: string[];
  }[];
};
export const extras = Object.assign(
  { measurements: [], datasets: [], presets: [], links: [] },
  snapshot,
) as unknown as Snapshot;
