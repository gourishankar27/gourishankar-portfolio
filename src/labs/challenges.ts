import { pose } from "./kinematics";
import {
  initial,
  plan,
  models,
  landing,
  type Inputs,
  type Model,
} from "./models";
import { catalog, type ProjectId } from "./catalog";
import { questions } from "./questions";

type Bounds = readonly [number, number, ...number[]];
type ParametersFor<K extends Model> = Partial<Record<keyof Inputs[K], Bounds>>;
export type Assessment = {
  baseline: string;
  current: string;
  success: boolean;
  feedback: string;
};
export type Challenge<K extends Model> = {
  id: string;
  project: ProjectId;
  model: K;
  title: string;
  objective: string;
  hint: string;
  explanation: string;
  access: string;
  limit: string;
  start: Inputs[K];
  parameters: ParametersFor<K>;
  evaluate: (s: Inputs[K]) => Assessment;
};
function define<K extends Model>(
  model: K,
  project: ProjectId,
  spec: Omit<Challenge<K>, "model" | "title" | "project" | "access" | "limit">,
): Challenge<K> {
  if (catalog[project].model !== model)
    throw Error("Wrong challenge binding for " + project);
  return {
    ...spec,
    model,
    project,
    title: questions[model],
    access: catalog[project].hint,
    limit: catalog[project].limit,
  };
}
const original = plan(initial.city.walls);
export const challenges = {
  sphere: define("sphere", "event-based-star-tracking", {
    id: "window",
    start: initial.sphere,
    parameters: {
      yaw: [-180, 180],
      pitch: [-65, 65],
      fov: [20, 65],
      sensor: [0, 1],
      speed: [0, 90],
    },
    objective:
      "Change rotation from 15° and bring at least 60 points into view.",
    hint: "Set rotation to 0°, keep tilt at 17° and try 65% frame width.",
    explanation:
      "Rotation changes which rays face the camera. A wider frame admits more points. A count cannot establish attitude accuracy. The fixed synthetic sky uses seed 83.",
    evaluate(s) {
      const n = models.sphere(s).n,
        success = s.yaw !== 15 && n >= 60;
      return {
        baseline: "20 stars · 37% width",
        current: n + " stars · " + s.fov + "% width",
        success,
        feedback: success
          ? "At least 60 directions fit the new window."
          : s.yaw === 15
            ? "Rotate the field away from its initial angle."
            : "Widen the window or search another part of the sky.",
      };
    },
  }),
  arm: define("arm", "vision-guided-diff-physics", {
    id: "elbow",
    start: initial.arm,
    parameters: {
      x: [36, 270],
      y: [32, 245],
      flip: [0, 1],
      manual: [0, 1],
      shoulder: [-30, 130],
      elbow: [-150, 150],
    },
    objective:
      "Find the opposite elbow pose for (159, 112) mm within 1 mm. Then try moving X beyond 232 mm.",
    hint: "Use Flip elbow in inverse mode. Try the horizontal slider at its maximum, then restore the target.",
    explanation:
      "Two rigid links can fold in either direction. The tip follows the sum of their rotated vectors. The dashed pose is the other inverse solution. The mint trail interpolates the joint angles, without collision checks.",
    evaluate(s) {
      const p = pose(s),
        success = s.x === 159 && s.y === 112 && p.elbow > 0 && p.miss <= 1;
      return {
        baseline: "−66.6° · 0 mm error",
        current: p.elbow.toFixed(1) + "° · " + p.miss.toFixed(2) + " mm error",
        success,
        feedback: success
          ? "Two elbows, same endpoint."
          : Math.hypot(s.x, s.y) > 232
            ? "Outside the 232 mm workspace. Shorten the reach."
            : "Return to the stated target and use a positive elbow angle.",
      };
    },
  }),
  rfq: define("rfq", "ownerpilot-ai-operating-copilot", {
    id: "review",
    start: initial.rfq,
    parameters: { size: [16, 32, 16, 32], offer: [0, 2], qty: [1, 10] },
    objective:
      "Approve a priced match for four 32 GB modules. Check the original lines first.",
    hint: "A is too small. B has no price. Compare line C with the request.",
    explanation:
      "A matching product still needs an attributable price. Every input change clears human approval. The link carries only the public RFQ configuration.",
    evaluate(s) {
      const q = models.rfq(s),
        success = s.approved && q.valid && s.size === 32 && s.qty === 4;
      return {
        baseline: "4 × 32 GB · on hold",
        current: q.valid
          ? s.qty + " units · $" + q.amount
          : "0 eligible lines selected",
        success,
        feedback: success
          ? "Approved against the priced source line."
          : s.qty !== 4 || s.size !== 32
            ? "Restore the requested capacity and quantity."
            : q.valid
              ? "Review the subtotal and approve."
              : q.read,
      };
    },
  }),
  memory: define("memory", "adaptive-digital-assistant", {
    id: "revision",
    start: { choice: 0, saved: 0, rev: 1, ask: true },
    parameters: {},
    objective:
      "Change the approved Python note to C++ and retrieve the approved revision.",
    hint: "Select C++, ask before approval, then approve and ask again.",
    explanation:
      "The draft and approved record are separate. Only the owner can replace the approved note. Links open the original fictional scenario and never include the notes.",
    evaluate(s) {
      const success = s.saved === 1 && s.choice === 1 && s.rev >= 2 && s.ask;
      return {
        baseline: "Revision 1 · Python",
        current:
          s.saved < 0
            ? "0 saved notes"
            : "Revision " + s.rev + " · " + models.memory(s).saved,
        success,
        feedback: success
          ? "Retrieval cites the revised note."
          : s.saved === 1
            ? "Select C++ and ask ADA to read it back."
            : "Only an approved change can replace the answer.",
      };
    },
  }),
  drone: define("drone", "autonomous-drone-navigation", {
    id: "touchdown",
    start: { ...initial.drone, k: 6, progress: 1 },
    parameters: { speed: [0, 20], k: [3, 30], integral: [0, 80] },
    objective: "At 15 cm/s, finish a landing within 5 cm of the platform.",
    hint: "Keep integral gain at 0.32, try proportional gain 1.4 and run the landing.",
    explanation:
      "The position term reacts to current error. Integral action accumulates persistent lag. The dashed reference uses gains 0.6 and 0.32 at your chosen speed.",
    evaluate(s) {
      const a = landing({ ...s, k: 6, integral: 32 })[320].err,
        b = landing(s)[320].err,
        success = s.speed === 15 && b <= 0.05 && s.progress === 1;
      return {
        baseline: (a * 100).toFixed(2) + " cm at 8 s",
        current: (b * 100).toFixed(2) + " cm at 8 s",
        success,
        feedback: success
          ? "Touchdown is inside tolerance."
          : s.speed !== 15
            ? "Set the platform to 15 cm/s."
            : b > 0.05
              ? "Lateral lag exceeds tolerance. Adjust the gains."
              : "Complete the landing to check touchdown.",
      };
    },
  }),
  goalie: define("goalie", "automated-goalie", {
    id: "block",
    start: initial.goalie,
    parameters: { rise: [132, 300], noise: [0, 12], samples: [6, 16] },
    objective:
      "Fit the noisy observations and launch a shot that lands within ±16 px of the paddle center.",
    hint: "Reduce detection noise to 1 px or collect more observations, then launch.",
    explanation:
      "A quadratic fit extrapolates to the goal line. Noise is generated with seed 103. The reference uses 5 px noise on the same shot and sample count. Paddle reach can limit a good estimate.",
    evaluate(s) {
      const now = models.goalie(s),
        base = models.goalie({ ...s, noise: 5 }),
        success = s.progress === 1 && now.blocked;
      return {
        baseline:
          base.err.toFixed(1) + " px · " + (base.blocked ? "block" : "miss"),
        current:
          now.err.toFixed(1) + " px · " + (now.blocked ? "block" : "miss"),
        success,
        feedback: success
          ? "The crossing falls inside the paddle."
          : now.blocked
            ? "Launch to test this fit."
            : "The crossing is beyond coverage. Reduce noise or increase observations.",
      };
    },
  }),
  forecast: define("forecast", "sp500-deep-learning-forecasting", {
    id: "directions",
    start: initial.forecast,
    parameters: { gate: [0, 100] },
    objective: "Beat five correct directions over 15 synthetic weeks.",
    hint: "Try putting less than 10% on the latest week.",
    explanation:
      "The previous two observations split the remaining weight equally. A correct sign can hide a large numerical error. Tuning on this example gives no out-of-sample guarantee.",
    evaluate(s) {
      const f = models.forecast(s),
        success = f.n > 5;
      return {
        baseline: "5 / 15 · 57% weight",
        current: f.n + " / 15 · " + s.gate + "% weight",
        success,
        feedback: success
          ? "More signs match on this fixed sample."
          : "Reduce the weight and watch the amber rings.",
      };
    },
  }),
  city: define("city", "mission-x-citycar", {
    id: "detour",
    start: { ...initial.city, cursor: 89 },
    parameters: { walls: [0, 111] },
    objective:
      "Close the outlined street and find a longer route to the amber goal.",
    hint: "Choose Block route or press Space in column 6, row 7. Undo reopens the last closure.",
    explanation:
      "A* adds the steps already taken to the remaining Manhattan distance. A blocked intersection can force the car away from the goal first. Each grid step costs one unit.",
    evaluate(s) {
      const { route, seen } = plan(s.walls),
        n = route.length - 1,
        base = original.route.length - 1,
        d = n - base;
      const success = s.walls.includes(89) && d > 0;
      return {
        baseline:
          base +
          " steps · cost " +
          base +
          " · " +
          original.seen.size +
          " explored",
        current:
          n >= 0
            ? n + " steps · cost " + n + " · " + seen.size + " explored"
            : "No path · " + seen.size + " explored",
        success,
        feedback:
          n < 0
            ? "The goal is disconnected. Undo a closure or clear the walls to reconnect it."
            : d > 0
              ? "The detour adds " +
                d +
                " steps. A* must leave the original corridor." +
                (success
                  ? ""
                  : " Close the marked street to meet the objective.")
              : "No extra distance yet. Close the marked street on the original route.",
      };
    },
  }),
};
export type Available = keyof typeof challenges;
export function challengeFor<K extends Available>(key: K): Challenge<K> {
  const entries: { [M in Available]: Challenge<M> } = challenges;
  return entries[key];
}
// The path identifies the project. Never serialize the component state or current search string.
export function encode<K extends Available>(
  model: K,
  s: Inputs[K],
  guided: boolean,
) {
  const c = challengeFor(model),
    fields = Object.keys(c.parameters) as (keyof Inputs[K])[];
  const values = fields.map((k) => {
    const value = s[k];
    return Array.isArray(value)
      ? [...value]
          .sort((a, b) => a - b)
          .map((n) => n.toString(36))
          .join("-")
      : String(Number(value));
  });
  return ["1", c.id, guided ? "c" : "e", ...values].join(".");
}
export function restore<K extends Available>(model: K, raw: string | null) {
  const c = challengeFor(model),
    fallback = { s: initial[model], guided: false, invalid: raw !== null };
  if (!raw || raw.length > 400) return fallback;
  const [version, id, mode, ...args] = raw.split("."),
    guided = mode === "c";
  const fields = Object.keys(c.parameters) as (keyof Inputs[K])[];
  if (
    version !== "1" ||
    id !== c.id ||
    (!guided && mode !== "e") ||
    fields.length !== args.length
  )
    return fallback;
  const s = { ...(guided ? c.start : initial[model]) };
  for (const [i, key] of fields.entries()) {
    const text = args[i],
      bounds = c.parameters[key]!;
    if (Array.isArray(s[key])) {
      const walls = text ? text.split("-").map((x) => parseInt(x, 36)) : [];
      if (
        new Set(walls).size !== walls.length ||
        walls.some(
          (n) =>
            !Number.isInteger(n) || n < 0 || n >= 112 || n === 85 || n === 26,
        )
      )
        return fallback;
      Object.assign(s, { [key]: walls });
    } else {
      const n = Number(text);
      if (
        !Number.isInteger(n) ||
        n < bounds[0] ||
        n > bounds[1] ||
        (bounds.length > 2 && !bounds.slice(2).includes(n))
      )
        return fallback;
      Object.assign(s, { [key]: typeof s[key] === "boolean" ? !!n : n });
    }
  }
  return encode(model, s, guided) === raw
    ? { s, guided, invalid: false }
    : fallback;
}
