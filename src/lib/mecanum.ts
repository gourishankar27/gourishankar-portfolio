export type Command = [number, number, number];
export type Mode = "manual" | "follower";
export const examples = {
  forward: [0.3, 0, 0],
  left: [0, 0.3, 0],
  spin: [0, 0, 0.8],
  diagonal: [0.3, 0.3, 0],
} satisfies Record<string, Command>;
export type Example = keyof typeof examples;
export const names = Object.keys(examples) as Example[];
export type DriveCopy = Record<Example, string> & {
  question: string;
  explanation: string;
  diagram: string;
};
export const defaultDrive: DriveCopy = {
  forward: "Forward",
  left: "Left strafe",
  spin: "Spin",
  diagonal: "Diagonal",
  question: "Can Mission-X move sideways?",
  explanation:
    "Start with a left strafe. Switch to Route follower and watch all four wheel speeds. Then try Diagonal.",
  diagram: "/projects/mission-x-citycar/mecanum.svg",
};
export const radius = 0.05,
  wheelbase = 0.3,
  track = 0.2,
  lever = (wheelbase + track) / 2;
export function inverse([x, y, w]: Command, mode: Mode) {
  const a = mode === "follower" ? 0 : y,
    turn = lever * w;
  const speeds = [x - a - turn, x + a + turn, x + a - turn, x - a + turn].map(
    (v) => (Math.abs(v) < 1e-10 ? 0 : v / radius),
  );
  return { applied: [x, a, w] as Command, speeds };
}
export function forward([fl, fr, rl, rr]: number[]): Command {
  const c = radius / 4;
  return [
    (fl + fr + rl + rr) * c,
    (-fl + fr + rl - rr) * c,
    ((-fl + fr - rl + rr) * c) / lever,
  ];
}
export function commandFrom(query: string) {
  const sp = new URLSearchParams(query);
  const example =
    names.find(
      (s) => sp.getAll("example").length === 1 && s === sp.get("example"),
    ) ?? "left";
  const mode: Mode =
    sp.getAll("mode").length === 1 && sp.get("mode") === "follower"
      ? "follower"
      : "manual";
  return { values: examples[example] as Command, mode };
}
export function exampleLink(example: Example, mode: Mode) {
  return (
    "/projects/mission-x-citycar?example=" +
    example +
    "&mode=" +
    mode +
    "#kinematics"
  );
}
export function lesson(x: number, y: number, w: number, follow: boolean) {
  if (follow && y && !x && !w)
    return [
      "The graph follower removes the strafe.",
      "It sets lateral velocity to zero. With no forward speed or turn requested, every wheel command is zero. Try Diagonal to see which part survives.",
    ];
  if (follow && y)
    return [
      "The sideways component drops out.",
      "The dashed arrow shows the request. Only forward speed and yaw pass through. Adjust Left strafe and the wheel speeds will stay fixed.",
    ];
  if (!x && !y && !w)
    return [
      "All four wheels are at rest.",
      "Choose a preset or move a slider to test a command.",
    ];
  if (follow)
    return [
      "Both modes agree here.",
      "The lateral request is already zero. Add some strafe and compare the two modes.",
    ];
  if (!x && !w)
    return [
      "Yes, in manual drive.",
      "Diagonal pairs turn in opposite directions. The lateral components add and the forward components cancel. Try Route follower with the same command.",
    ];
  if (!y && !w)
    return [
      "Four equal wheel speeds.",
      "The forward component reaches every wheel with the same sign. A negative value commands reverse motion.",
    ];
  if (!x && !y)
    return [
      "A turn in place.",
      "Left and right wheels receive opposite commands. The body rotates with no requested translation.",
    ];
  if (!w && Math.abs(x) === Math.abs(y))
    return [
      "Two wheels receive zero.",
      "Equal forward and lateral magnitudes cancel on one diagonal and add on the other. Compare this with the route follower.",
    ];
  return [
    "Each wheel combines three terms.",
    "Forward speed adds equally. Strafe changes opposite diagonals. Yaw changes opposite sides. The arrows describe one instant in the body frame.",
  ];
}
