import type { Inputs } from "./models";
const d = Math.PI / 180;
export function forward(shoulder: number, elbow: number) {
  const a = shoulder * d,
    b = (shoulder + elbow) * d;
  const x = 130 * Math.cos(a),
    y = 130 * Math.sin(a);
  return { x, y, tipX: x + 102 * Math.cos(b), tipY: y + 102 * Math.sin(b) };
}
export function pose(s: Inputs["arm"]) {
  const r = Math.hypot(s.x, s.y);
  const b =
    Math.acos(
      Math.min(
        1,
        Math.max(-1, (r * r - 130 ** 2 - 102 ** 2) / (2 * 130 * 102)),
      ),
    ) * (s.flip ? 1 : -1);
  const a =
    Math.atan2(s.y, s.x) -
    Math.atan2(102 * Math.sin(b), 130 + 102 * Math.cos(b));
  const shoulder = s.manual ? s.shoulder : a / d,
    elbow = s.manual ? s.elbow : b / d;
  const position = forward(shoulder, elbow);
  return {
    ...position,
    shoulder,
    elbow,
    miss: Math.hypot(s.x - position.tipX, s.y - position.tipY),
  };
}
export function trajectory(s: Inputs["arm"]) {
  const start = pose({ ...s, manual: false, flip: !s.flip }),
    end = pose(s);
  return Array.from({ length: 41 }, (_, i) =>
    forward(
      start.shoulder + ((end.shoulder - start.shoulder) * i) / 40,
      start.elbow + ((end.elbow - start.elbow) * i) / 40,
    ),
  );
}
