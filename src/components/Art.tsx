import theme from "@/snapshot/theme.json";
export function Orbit() {
  return (
    <svg
      viewBox="0 0 44 44"
      width="39"
      height="39"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
    >
      <path d="M35 13a16 16 0 1 0 3 9H22" />
      <path d="M3 29Q1 38 23 28T40 12" strokeWidth="1.8" />
      <circle cx="37" cy="18" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}
export function Lens() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="7" />
      <path d="m15.5 15.5 6 6" />
    </svg>
  );
}

function background() {
  let seed = 608;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const dots = Array.from({ length: theme.density }, (_, i) => (
    <circle
      key={i}
      cx={Math.floor(random() * 1000)}
      cy={Math.floor(random() * 600)}
      r={(random() ** 3 * 1.35 + 0.35).toFixed(1)}
      fill="#cfedff"
      opacity={(0.16 + random() * 0.6).toFixed(2)}
    />
  ));
  return dots;
}
const dots = background();
export function Sky() {
  return (
    <svg
      className="sky"
      aria-hidden="true"
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
    >
      {dots}
      <g fill="none" stroke="#87c9df" strokeWidth=".8" strokeOpacity=".22">
        <ellipse
          cx="355"
          cy="334"
          rx="556"
          ry="298"
          transform="rotate(-25 355 334)"
        />
        <ellipse
          cx="363"
          cy="334"
          rx="532"
          ry="264"
          transform="rotate(-25 363 334)"
          strokeDasharray="2 10"
        />
        <circle r="477" cx="248" cy="284" strokeDasharray="3 9" />
      </g>
      <g className="spark" fill="#acede3">
        <path d="M752 51q3 13 14 14-11 1-14 14-2-13-14-14 12-1 14-14Z" />
        <path d="M58 393q2 9 10 10-8 1-10 10-1-9-10-10 9-1 10-10Z" />
      </g>
    </svg>
  );
}
