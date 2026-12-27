import type { Model } from "./models";
export interface Demo {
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
export const catalog = {
  "event-based-star-tracking": {
    model: "sphere",
    color: "#8ce8df",
    skill: "Estimation and sensor geometry",
    title: "Event-Based Star Tracking",
    area: "Space autonomy",
    cat: "Research",
    date: "2026",
    skills: ["Event cameras", "State estimation", "Python"],
    pitch:
      "Estimate a spacecraft’s orientation from tiny changes in starlight.",
    lab: "Rotate the celestial sphere",
    hint: "Drag the sphere or adjust the viewing angles. Watch which stars fall inside the camera frame.",
    limit:
      "The sky uses synthetic 3D points. The camera window illustrates the field of view. The research used event-camera measurements and a weighted Wahba solver.",
    contribution:
      "As a research assistant at Arizona State University, I worked on a NASA project with Alphacore. I estimated the speed of each star across the image, corrected the measured center and gave less weight to fast or weak observations.",
    result:
      "Both versions processed about 8.7 million events in 372 batches on one three-second track. Mean latency went from 8.47 to 8.17 ms. The comparison needs a trusted reference orientation to establish accuracy.",
  },
  "ownerpilot-ai-operating-copilot": {
    model: "rfq",
    color: "#c3a8ff",
    skill: "Information retrieval",
    title: "OwnerPilot",
    area: "Applied AI",
    cat: "AI",
    date: "2026",
    skills: ["Hybrid retrieval", "Ollama", "FastAPI"],
    pitch: "Turn messy purchase requests into quotes a person can verify.",
    lab: "Review a supplier match",
    hint: "A buyer needs DDR5 memory. Compare the capacity and price on three offers, then approve an eligible draft.",
    limit:
      "This fictional example uses deterministic checks and a subtotal before fees. No model, supplier API, purchase or payment is involved.",
    contribution:
      "I built a workflow for reviewing document extraction, resolving ambiguous catalog matches and checking citations from local language models. The server calculates amounts from the supplier offers a reviewer selects.",
    result:
      "The selected hybrid inspected every one of 324 lines and completed 52 of 60 held-out fictional requests. A second approach completed 56. Neither met the target of 57. A separate deterministic report completed the required source checks in all 60 cases.",
  },
  "vision-guided-diff-physics": {
    model: "arm",
    color: "#ffbf83",
    skill: "Robot kinematics",
    title: "Vision-Guided Robotic Manipulation",
    area: "Robot learning",
    cat: "Robotics",
    date: "2025–26",
    skills: ["C++", "ROS 2", "MoveIt 2", "Warp"],
    pitch:
      "Plan a robot arm’s motion and study what happens when it pushes a cube.",
    lab: "Reach a target",
    hint: "Drag the amber target or set its coordinates. Flip the elbow to find a second joint configuration for the same endpoint.",
    limit:
      "This teaching model solves planar inverse kinematics for two links. It ignores collisions and joint limits. The actual experiments used a simulated Franka Panda.",
    contribution:
      "I connected RGB-D perception, C++ motion planning and measured joint feedback in Gazebo. When a tool slid along the cube instead of moving it sideways, I tested a new two-post contact fixture.",
    result:
      "The arm reached 11 of 11 designated reachable goals. The largest terminal flange error was 0.817 mm. A separate study measured 2.834 mm stopping-position RMSE on 64 held-out conditions. All manipulation results come from simulation.",
  },
  "adaptive-digital-assistant": {
    model: "memory",
    color: "#9fc6ff",
    skill: "Android and persistent memory",
    title: "Adaptive Digital Assistant",
    area: "Private AI",
    cat: "AI",
    date: "2026",
    skills: ["Kotlin", "FastAPI", "Retrieval"],
    pitch:
      "Give a personal assistant a memory that its owner can inspect and change.",
    lab: "Decide what ADA remembers",
    hint: "Approve a preference, change the draft, then ask which language you prefer. Does an unapproved change affect the answer?",
    limit:
      "This local state machine uses fictional notes. It keeps nothing after you leave this page. The real application uses encrypted Android storage and a private server.",
    contribution:
      "I built the Android client and Python services for a privately hosted assistant. Retrieved passages retain source links. A request journal helps the app recover an interrupted operation without repeating a write.",
    result:
      "The private release preparation recorded 336 Android unit tests per selected host build and 72 web unit tests. Physical-device voice checks remain open.",
  },
  "mission-x-citycar": {
    model: "city",
    color: "#8ce7bd",
    skill: "Graph search and planning",
    title: "Mission-X CityCar",
    area: "Mobile robotics",
    cat: "Robotics",
    date: "2026",
    skills: ["ROS 2", "A*", "Raspberry Pi"],
    pitch:
      "Navigate a city grid, avoid obstacles and find a new route when the road closes.",
    lab: "Plan a path through the city",
    hint: "Tap any square to toggle a wall. On the map, use the arrow keys and Space, or block the current route below.",
    limit:
      "The demo runs A* on a four-neighbor grid using Manhattan distance. The ROS 2 project uses a waypoint graph. The grid does not represent physical vehicle tests.",
    contribution:
      "I built a route planner, corner-aware path follower and recovery logic. A common velocity interface connects the navigation system to Gazebo and Raspberry Pi motor drivers.",
    result:
      "The project documents simulation workflows and implements hardware interfaces. End-to-end physical navigation, braking and recovery rates still need measured trials.",
  },
  "autonomous-drone-navigation": {
    model: "drone",
    color: "#89d9ff",
    skill: "Feedback control",
    title: "Autonomous Drone Landing",
    area: "Visual control",
    cat: "Robotics",
    date: "2025",
    skills: ["MATLAB", "Simulink", "PI control"],
    pitch: "Track a moving landing platform and reduce drift during descent.",
    lab: "Land on a moving platform",
    hint: "Set the platform speed and tracking gain. Run a landing and try to finish within 5 cm of the moving target.",
    limit:
      "This simplified one-dimensional PI controller integrates position error every 25 ms with a speed limit. Altitude follows a fixed schedule. The trial below is a separate hardware result.",
    contribution:
      "I used color segmentation to find the landing platform in a Parrot Mambo camera feed. Centroid error drove a PI controller, and a state machine coordinated tracking, descent and landing.",
    result:
      "In 10 indoor trials, 80% of landings finished within 5 cm. The reported average tracking error stayed below 8 pixels. The platform moved at up to 0.2 m/s.",
  },
  "automated-goalie": {
    model: "goalie",
    color: "#ffab98",
    skill: "Trajectory prediction",
    title: "Automated Goalie",
    area: "Computer vision",
    cat: "Robotics",
    date: "2025",
    skills: ["YOLOv8", "OpenCV", "Raspberry Pi"],
    pitch:
      "Predict where a ping pong ball will cross the goal and move a blocker into place.",
    lab: "Predict the interception",
    hint: "Fit a trajectory to the observed points. Add camera noise or change the number of samples, then launch the ball.",
    limit:
      "The example fits a quadratic curve to noisy synthetic positions. The paddle covers 16 pixels on either side of its center. It does not run a camera or servo.",
    contribution:
      "I connected a ball detector to a calibrated position estimate, fit the recent trajectory and sent a blocking angle to a servo over MQTT. The hardware used a Raspberry Pi 5 and Pi Camera.",
    result:
      "The custom detector reported 92% mAP and approximately 2.7 ms inference per frame. These figures measure detection. The project did not establish a 92% blocking rate.",
  },
  "sp500-deep-learning-forecasting": {
    model: "forecast",
    color: "#d0b5ff",
    skill: "Time-series modeling",
    title: "S&P 500 Forecasting",
    area: "Time-series ML",
    cat: "AI",
    date: "2025",
    skills: ["PyTorch", "TFT", "LSTM"],
    pitch:
      "Explore how the weight of recent observations changes a time-series prediction.",
    lab: "Reweight a forecast",
    hint: "Compare each week with an estimate from the preceding three weeks. Change the newest observation’s weight and watch the predictions move.",
    limit:
      "The chart uses invented returns and a transparent weighted average. This is an illustration of weighting, separate from the trained transformer. It provides no market prediction.",
    contribution:
      "I aligned market observations with the dates when macroeconomic releases became available. I compared a Temporal Fusion Transformer against LSTM and ARIMAX baselines, then tested attention conditioned on market volatility.",
    result:
      "In the reported weekly evaluation, directional accuracy changed from 57.9% to 59.4% with regime-aware attention. Historical model evaluation does not establish future results.",
  },
} satisfies Record<string, Demo>;
export type ProjectId = keyof typeof catalog;
export function demoFor(id: string) {
  if (!Object.hasOwn(catalog, id))
    throw new Error("Missing demonstration for " + id);
  return catalog[id as ProjectId];
}
export const featured: ProjectId[] = [
  "event-based-star-tracking",
  "vision-guided-diff-physics",
  "ownerpilot-ai-operating-copilot",
];
