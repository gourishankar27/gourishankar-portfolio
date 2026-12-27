import type { Model } from "./models";
export const questions = {
  city: "Can the car still reach its destination after a road closure?",
  sphere: "How many stars can you bring into the sensor frame?",
  arm: "Can two elbow positions reach the same point?",
  rfq: "Which supplier line is safe to approve?",
  memory: "Can a draft change an approved answer?",
  drone: "Can you land within 5 cm of a moving target?",
  goalie: "How much camera noise can the blocker tolerate?",
  forecast: "Will a heavier recent weight improve this forecast?",
} satisfies Record<Model, string>;
export const introductions = {
  city: "I built a ROS 2 waypoint planner and recovery logic. Physical navigation still needs measured trials.",
  sphere:
    "I corrected moving star centroids and reweighted observations. Accuracy still needs a reference attitude.",
  arm: "I linked RGB-D perception to motion planning in Gazebo. The arm reached 11 of 11 reachable targets in simulation.",
  rfq: "I built a source review workflow. The selected hybrid completed 52 of 60 held-out fictional requests.",
  memory:
    "I built the Android client and retrieval services. Physical-device voice checks remain open.",
  drone:
    "I coupled vision and PI control. Eight of ten indoor landings finished within 5 cm.",
  goalie:
    "I connected a detector to a servo. The reported 92% mAP measures detection only.",
  forecast:
    "I tested volatility-aware attention. Historical directional accuracy rose from 57.9% to 59.4%.",
} satisfies Record<Model, string>;
