import {
  initial,
  models,
  block,
  plan,
  landing,
  type Inputs,
  type Model,
} from "./models";
import { challengeFor, encode, restore, type Assessment } from "./challenges";
import { pose } from "./kinematics";
import approved from "@/snapshot/settings.json";
export type Settings = {
  model: Model;
  title: string;
  objective: string;
  hint: string;
  explanation: string;
  start: Inputs[Model];
  defaults: Inputs[Model];
  bounds: Record<string, number[]>;
  target?: number;
  failure: string;
  success: string;
  difficulty: string;
  access: string;
  documentation: string;
};
export const config = (id: string) =>
  (approved as unknown as Record<string, Settings>)[id];
export function assess<K extends Model>(
  m: K,
  state: Inputs[K],
  settings?: Settings,
): Assessment {
  const base = challengeFor(m).evaluate(state);
  if (!settings) return base;
  let success = base.success;
  const t = settings.target;
  if (t !== undefined) {
    const s = state as Inputs["sphere"] &
      Inputs["city"] &
      Inputs["drone"] &
      Inputs["arm"] &
      Inputs["forecast"] &
      Inputs["goalie"];
    switch (m) {
      case "sphere":
        success = s.yaw !== 15 && models.sphere(s).n >= t;
        break;
      case "city":
        success =
          s.walls.includes(89) &&
          plan(s.walls).route.length - plan(initial.city.walls).route.length >=
            t;
        break;
      case "arm":
        success =
          s.x === 159 && s.y === 112 && pose(s).elbow > 0 && pose(s).miss <= t;
        break;
      case "forecast":
        success = models.forecast(s).n > t;
        break;
      case "drone":
        success =
          s.speed === 15 && s.progress === 1 && landing(s)[320].err <= t / 100;
        break;
      case "goalie":
        success = s.progress === 1 && models.goalie(s).err <= t;
        break;
    }
  }
  return {
    ...base,
    success,
    feedback:
      (success ? settings.success : settings.failure) ||
      (success === base.success
        ? base.feedback
        : success
          ? "Configured target achieved."
          : "Check the configured threshold."),
  };
}
export function clampInputs<K extends Model>(
  v: Inputs[K],
  settings?: Settings,
): Inputs[K] {
  if (!settings) return v;
  const next = { ...v };
  for (const [k, [lo, hi]] of Object.entries(settings.bounds)) {
    const x = Reflect.get(v, k);
    if (typeof x === "number")
      Reflect.set(next, k, Math.min(hi, Math.max(lo, x)));
  }
  return next;
}
export function checkedToken(m: Model, s: Inputs[Model], guided: boolean) {
  const token = encode(m, s, guided),
    decoded = restore(m, token);
  if (decoded.invalid) throw Error("Outside tested parameter limits");
  return token;
}
export const limits: Partial<Record<Model, number[]>> = {
  arm: [0.001, 1],
  sphere: [21, 70],
  drone: [0.1, 5],
  forecast: [5, 14],
  goalie: [1, 16],
  city: [1, 2],
};
export function verify(settings: Settings) {
  const { model: m, target: t, bounds, defaults, start } = settings,
    c = challengeFor(m);
  if (!c) throw Error("Unknown template");
  const limit = limits[m];
  if (limit && (t === undefined || t < limit[0] || t > limit[1]))
    throw Error("Supported target range " + limit.join(" – "));
  if (!limit && t !== undefined) throw Error("This template has a fixed goal");
  if (Object.keys(bounds).join() !== Object.keys(c.parameters).join())
    throw Error("Keep tested parameters and ordering");
  for (const [k, b] of Object.entries(bounds)) {
    const [lo, hi, ...values] = (c.parameters as Record<string, number[]>)[k];
    if (
      b.length !== values.length + 2 ||
      !Number.isInteger(b[0]) ||
      !Number.isInteger(b[1]) ||
      b[0] < lo ||
      b[1] > hi ||
      b[0] >= b[1] ||
      b.slice(2).join() !== values.join() ||
      ((values.length || k === "walls") && (b[0] !== lo || b[1] !== hi))
    )
      throw Error("Invalid bounds for " + k);
  }
  for (const [v, ref] of [
    [defaults, initial[m]],
    [start, c.start],
  ] as const) {
    if (Object.keys(v).sort().join() !== Object.keys(ref).sort().join())
      throw Error("Invalid initial fields");
    for (const [k, x] of Object.entries(ref)) {
      const n = Reflect.get(v, k);
      if (
        typeof n !== typeof x ||
        Array.isArray(x) !== Array.isArray(n) ||
        (!(k in bounds) && n !== x)
      )
        throw Error("Fixed initial condition: " + k);
    }
    checkedToken(m, v, true);
    if (JSON.stringify(clampInputs(v, settings)) !== JSON.stringify(v))
      throw Error("Initial condition outside selected bounds");
  }
  const solutions: Inputs = {
    arm: { ...initial.arm, flip: true },
    city: block(initial.city),
    sphere: { ...initial.sphere, yaw: 0, fov: 65 },
    rfq: { ...initial.rfq, offer: 2, approved: true },
    drone: { ...initial.drone, progress: 1 },
    goalie: { ...initial.goalie, noise: 0, progress: 1 },
    forecast: { gate: 0 },
    memory: { choice: 1, saved: 1, ask: true, rev: 2 },
  };
  const result = assess(m, clampInputs(solutions[m], settings), settings);
  if (!result.success || assess(m, start, settings).success)
    throw Error("Challenge must start unmet and pass the reviewed solution");
  return { token: checkedToken(m, start, true), result };
}
