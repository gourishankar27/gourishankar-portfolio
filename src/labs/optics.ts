// Independent central ray under constant angular speed, 240 px focal length.
// A 40 ms uniform time window gives a 20 ms mean sample age.
export function observation(speed: number) {
  const omega = (speed * Math.PI) / 180;
  const trail = Array.from(
    { length: 9 },
    (_, i) => 240 * Math.tan(omega * (i - 8) * 0.005),
  );
  const center = trail.reduce((a, b) => a + b, 0) / trail.length;
  const spread = Math.sqrt(
    trail.reduce((sum, x) => sum + (x - center) ** 2, 0) / trail.length,
  );
  return { trail, center, spread, extrapolated: center + 240 * omega * 0.02 };
}
