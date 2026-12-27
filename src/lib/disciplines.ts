import type { Model } from "@/labs/models";
export const disciplines: Record<string, { label: string; models: Model[] }> = {
  robotics: {
    label: "Robotics & Autonomous Systems",
    models: ["arm", "city", "drone", "goalie"],
  },
  ai: {
    label: "Artificial Intelligence",
    models: ["rfq", "memory", "forecast", "arm", "goalie"],
  },
  vision: {
    label: "Computer Vision",
    models: ["arm", "sphere", "drone", "goalie"],
  },
  research: {
    label: "Research & Scientific Computing",
    models: ["sphere", "arm", "forecast"],
  },
  software: {
    label: "Software Engineering",
    models: ["rfq", "memory", "city", "arm"],
  },
};
