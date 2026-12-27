import type { Project } from "@/types/project";
import snapshot from "@/snapshot/projects.json";
export const featuredProjects = snapshot as Project[];
export const miniProjects: Project[] = [];
