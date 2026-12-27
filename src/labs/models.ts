/* Original local teaching models for the Night Sky portfolio. SVG coordinates use a 640 x 360 frame. */

import { pose, trajectory } from "./kinematics";
const pi = Math.PI,
  tau = 2 * pi,
  deg = pi / 180,
  { sin, cos, abs, sqrt, round, min, max } = Math;
const clip = (x: number, a: number, b: number) => min(b, max(a, x)),
  fmt = (n: number) => Number(n.toFixed(2)),
  dollar = (n: number) => "$" + n.toFixed(2);
const tone = [
  "#8ce8df",
  "#c3a8ff",
  "#ffbf83",
  "#9fc6ff",
  "#8ce7bd",
  "#89d9ff",
  "#ffab98",
  "#d0b5ff",
];
const off = "#eaf5fa",
  muted = "#a5bbcf",
  dark = "#0a1927",
  grid = "#2d455d",
  good = "#8ce7bd",
  warm = "#ffbc85";
const line = (
  x: number,
  y: number,
  X: number,
  Y: number,
  c: string,
  w = 1,
  o = 1,
  d = "",
) =>
  `<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${c}" stroke-linecap="round" stroke-width="${w}" opacity="${o}" stroke-dasharray="${d || "none"}"/>`;
const path = (s: string, c: string, w = 1, f = "none", o = 1) =>
  `<path d="${s}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="${f}" opacity="${o}"/>`;
const rect = (
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
  st = "none",
  r = 7,
  o = 1,
  sw = 1,
) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${st}" rx="${r}" stroke-width="${sw}" opacity="${o}"/>`;
const dot = (
  x: number,
  y: number,
  r: number,
  c: string,
  st = "none",
  o = 1,
  sw = 1,
) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${st}" opacity="${o}" stroke-width="${sw}"/>`;
const txt = (x: number, y: number, t: string, c = off, z = 17, a = "middle") =>
  `<text x="${x}" y="${y}" font-family="Mono,monospace" font-size="${z}" text-anchor="${a}" fill="${c}">${t}</text>`;
function glow(x: number, y: number, c: string, r = 5) {
  return (
    dot(x, y, r * 3.3, c, "none", 0.08) +
    dot(x, y, r * 1.9, c, "none", 0.2) +
    dot(x, y, r, c)
  );
}
function plus(x: number, y: number, r = 7, c = off) {
  return line(x - r, y, x + r, y, c, 1.5) + line(x, y - r, x, y + r, c, 1.5);
}
const seq = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");
function mesh(c: string) {
  return (
    seq(19, (i) => line(32 + i * 32, 16, 32 + i * 32, 344, c, 0.65, 0.12)) +
    seq(11, (i) => line(16, 20 + i * 32, 624, 20 + i * 32, c, 0.65, 0.12))
  );
}
function shell(k: number, body: string, gridOn = true) {
  // Engines can differ in the final ULP of a trig result. Round only the
  // drawing coordinates, never the calculated outcomes or fitted curve.
  body = body.replace(/\d+\.\d{4,}/g, (n) =>
    String(Number(Number(n).toFixed(3))),
  );
  return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360" class="drawing art${k}">${gridOn ? mesh(tone[k]) : ""}${body}</svg>`;
}
function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const rand = random(83);
export const stars = Array.from({ length: 610 }, () => {
  const a = rand() * tau,
    y = rand() * 2 - 1,
    l = sqrt(1 - y * y);
  return [l * cos(a), y, l * sin(a), fmt(0.65 + 2.4 * rand() ** 5)];
});
export function sphere(s: Inputs["sphere"]) {
  const a = s.yaw * deg,
    b = s.pitch * deg,
    r = 153,
    w = s.fov / 100;
  const points = [];
  let art = dot(320, 180, r, "#102c3b", "#477f8d", 0.94, 1.5);
  const proj = (x: number, y: number, z: number) => {
    const u = x * cos(a) + z * sin(a),
      v = z * cos(a) - x * sin(a);
    return [u, y * cos(b) - v * sin(b), v * cos(b) + y * sin(b)];
  };
  for (let j = 0; j < 17; j++) {
    let active = false,
      d = "";
    for (let n = 0; n <= 96; n++) {
      const u = j < 10 ? (j * pi) / 10 : (n * tau) / 96,
        v = j < 10 ? (n * tau) / 96 : ((j - 13) * pi) / 8;
      const [X, Y, Z] = proj(cos(u) * cos(v), sin(v), sin(u) * cos(v));
      if (Z < 0) {
        active = false;
        continue;
      }
      d += (active ? "L" : "M") + fmt(320 + r * X) + " " + fmt(180 + r * Y);
      active = true;
    }
    if (d) art += path(d, "#5392a3", j === 13 ? 1.4 : 0.7, "none", 0.57);
  }
  for (const [x, y, z, sz] of stars) {
    const [X, Y, Z] = proj(x, y, z);
    if (Z < 0) continue;
    const inside = abs(X) <= w && abs(Y) <= w * 0.65;
    const px = fmt(320 + r * X),
      py = fmt(180 + r * Y);
    if (inside) points.push([px, py]);
    art += inside
      ? glow(px, py, tone[0], sz)
      : dot(px, py, sz, "#d4e8ff", "none", fmt(0.26 + 0.68 * Z));
  }
  art +=
    rect(
      320 - r * w,
      180 - r * w * 0.65,
      2 * r * w,
      2 * r * w * 0.65,
      "none",
      tone[0],
      1,
      1,
      1.7,
    ) + plus(320, 180, 7, tone[0]);
  art +=
    line(320 + r * w, 180 - r * w * 0.65, 498, 60, tone[0], 1, 0.7) +
    line(498, 60, 583, 60, tone[0], 1, 0.7) +
    txt(545, 48, "SENSOR", tone[0], 15);
  art +=
    txt(96, 294, s.yaw + "°", off, 26) +
    txt(96, 317, "YAW", muted, 14) +
    line(97, 267, 176, 237, muted, 1, 0.75);
  if (s.sensor) {
    art = rect(70, 17.5, 500, 325, dark, tone[0]) + plus(320, 180);
    for (const [px, py] of points)
      art += glow(
        320 + ((px - 320) * 250) / (r * w),
        180 + ((py - 180) * 250) / (r * w),
        tone[0],
        3,
      );
  }
  return {
    svg: shell(0, art, false),
    read: points.length + " visible stars",
    note: s.sensor
      ? "Sensor view · projected points inside the camera window."
      : "The mint frame counts stars on the front hemisphere. Rotate the sky or widen the view.",
    n: points.length,
  };
}
export const offers = [
  { ram: 16, price: 36 },
  { ram: 32, price: null },
  { ram: 32, price: 68 },
];
export function rfq(s: Inputs["rfq"]) {
  const chosen = offers[s.offer],
    valid = chosen.ram === s.size && chosen.price !== null;
  const amount = valid ? chosen.price! * s.qty : null;
  const state =
    chosen.ram !== s.size
      ? "Capacity mismatch"
      : chosen.price === null
        ? "Missing price"
        : s.approved
          ? "Draft approved"
          : "Ready for review";
  const c = tone[1];
  let art =
    rect(29, 90, 135, 180, dark, c, 9) +
    path("M123 90V130H163", c, 1.3, "#362859") +
    txt(49, 132, "RFQ", c, 23, "start");
  art +=
    txt(49, 177, s.size + " GB", off, 21, "start") +
    txt(49, 204, "DDR5", muted, 16, "start") +
    txt(49, 244, "Qty " + s.qty, off, 17, "start");
  art += seq(3, (i) => {
    const y = 78 + 102 * i,
      p = offers[i],
      sel = i === s.offer,
      clr = sel ? c : "#4e5878";
    return (
      path(
        `M164 180H185Q197 180 197 ${(y + 180) / 2}V${y}H229`,
        clr,
        sel ? 2 : 1,
      ) +
      line(412, y, 446, 180, clr, sel ? 2 : 1) +
      rect(
        226,
        y - 37,
        186,
        74,
        sel ? "#302849" : dark,
        clr,
        8,
        1,
        sel ? 2.5 : 1,
      ) +
      txt(
        243,
        y - 5,
        "Offer " + ["A", "B", "C"][i],
        sel ? c : muted,
        16,
        "start",
      ) +
      txt(
        243,
        y + 19,
        p.ram +
          " GB  " +
          (p.price === null ? "No price" : "$" + p.price + " ea."),
        off,
        17,
        "start",
      )
    );
  });
  art +=
    line(446, 180, 471, 180, c, 2) +
    rect(471, 117, 144, 126, dark, valid ? good : warm, 12) +
    txt(
      543,
      151,
      valid ? (s.approved ? "REVIEWED" : "SUBTOTAL") : "ON HOLD",
      valid ? good : warm,
      15,
    ) +
    txt(543, 194, valid ? "$" + amount : "—", off, 26) +
    txt(543, 221, valid ? "USD" : "Check offer", muted, 14);
  return {
    svg: shell(1, art),
    read: state,
    note: valid
      ? dollar(amount!) +
        " for " +
        s.qty +
        " units at " +
        dollar(chosen.price!) +
        " each. " +
        (s.approved
          ? "Changing an input clears approval."
          : "Approve this sample draft to finish.")
      : "A · 16 GB at $36. B · 32 GB without a price. C · 32 GB at $68. Match the capacity and check the price.",
    valid,
    amount,
  };
}
export function arm(s: Inputs["arm"]) {
  const c = tone[2],
    { x, y } = s,
    solution = pose(s),
    other = pose({ ...s, manual: false, flip: !s.flip });
  const X = 215 + solution.x,
    Y = 283 - solution.y,
    E = 215 + solution.tipX,
    F = 283 - solution.tipY;
  let art = path(
    "M215 51A232 232 0 0 1 447 283H215Z",
    "#835f47",
    1.4,
    "#362b2b",
    0.63,
  );
  art +=
    seq(8, (i) =>
      line(
        215,
        283,
        215 + 232 * sin((i * pi) / 14),
        283 - 232 * cos((i * pi) / 14),
        c,
        1,
        0.12,
      ),
    ) +
    seq(3, (i) =>
      path(
        `M215 ${283 - 58 * (i + 1)}A${58 * (i + 1)} ${58 * (i + 1)} 0 0 1 ${215 + 58 * (i + 1)} 283`,
        c,
        1,
        "none",
        0.22,
      ),
    );
  art += path(
    "M89 307H492M166 306L179 274H251L264 306Z",
    "#788fa8",
    2,
    "#253344",
  );
  function link(x0: number, y0: number, x1: number, y1: number) {
    return (
      line(x0, y0, x1, y1, "#080f18", 33) +
      line(x0, y0, x1, y1, "#8193ac", 28) +
      line(x0, y0 - 3, x1, y1 - 3, "#d9e5ee", 21) +
      line(x0, y0 - 3, x1, y1 - 3, "#627c8e", 3)
    );
  }
  art +=
    line(215, 283, 215 + other.x, 283 - other.y, muted, 5, 0.9, "7 5") +
    line(
      215 + other.x,
      283 - other.y,
      215 + other.tipX,
      283 - other.tipY,
      muted,
      5,
      0.9,
      "7 5",
    );
  art += path(
    trajectory(s)
      .map(
        ({ tipX, tipY }, i) =>
          (i ? "L" : "M") + fmt(215 + tipX) + " " + fmt(283 - tipY),
      )
      .join(""),
    good,
    2,
  );
  art += link(215, 283, X, Y) + link(X, Y, E, F);
  for (const [px, py] of [
    [215, 283],
    [X, Y],
    [E, F],
  ])
    art +=
      dot(px, py, 18, dark, "#daeaff", 1, 3) +
      dot(px, py, 11, "#374e5a", c, 1, 2) +
      dot(px, py, 4, c);
  const tx = 215 + x,
    ty = 283 - y;
  art +=
    line(tx, ty, tx, 283, c, 1, 0.7, "3 5") +
    line(tx, ty, 215, ty, c, 1, 0.7, "3 5") +
    line(E, F, tx, ty, warm, 2, 0.85, "4 4");
  art +=
    dot(tx, ty, 25, "none", c, 1, 1.8) +
    plus(tx, ty, 9, c) +
    txt(526, 50, "TARGET", c, 14) +
    txt(526, 78, x + ", " + y, off, 19) +
    txt(526, 102, "mm", muted, 15);
  const { miss } = solution;
  return {
    svg: shell(2, '<g transform="translate(16 4) scale(.94)">' + art + "</g>"),
    read:
      abs(miss) > 0.001
        ? (s.manual ? "Endpoint misses by " : "Beyond reach by ") +
          abs(miss).toFixed(1) +
          " mm"
        : "Target reached",
    note:
      "Error " +
      abs(miss).toFixed(1) +
      " mm · Shoulder " +
      solution.shoulder.toFixed(1) +
      "° · Elbow " +
      solution.elbow.toFixed(1) +
      "°. Link lengths are 130 and 102 mm. Maximum extension is 232 mm.",
    E,
    F,
    miss,
  };
}
const prefs = ["Python", "C++", "MATLAB"];
export function memory(s: Inputs["memory"]) {
  const c = tone[3],
    p = prefs[s.choice],
    saved = s.saved < 0 ? "No preference" : prefs[s.saved],
    same = s.choice === s.saved;
  let art =
    rect(41, 37, 157, 286, "#101c31", "#94aedd", 22, 1, 2) +
    rect(95, 49, 47, 5, "#5e789a") +
    rect(83, 302, 70, 4, "#8299b8");
  art +=
    txt(64, 91, "ADA", c, 23, "start") +
    rect(57, 111, 124, 47, "#24344b") +
    txt(119, 140, "I prefer", off, 17) +
    rect(71, 173, 109, 44, "#304d69") +
    txt(125, 200, p, off, 18) +
    txt(119, 257, "New note", muted, 15);
  art +=
    line(198, 180, 248, 180, c, 1.6) +
    glow(222, 180, c, 4) +
    rect(248, 130, 132, 100, "#1b3450", same ? good : c, 10) +
    txt(314, 172, same ? "Approved" : "Review", same ? good : c, 19) +
    txt(314, 199, "by owner", off, 15);
  art +=
    path("M380 180H409V101H438M409 180V259H438", c, 1.4) + glow(409, 180, c, 3);
  for (let i = 0; i < 2; i++) {
    const y = 52 + i * 158;
    art +=
      rect(438, y, 174, 98, "#102032", s.saved >= 0 ? good : grid, 10) +
      txt(525, y + 33, i ? "RETRIEVAL" : "MEMORY", muted, 15) +
      txt(525, y + 66, i && !s.ask ? "Ask first" : saved, off, 17);
  }
  return {
    svg: shell(3, art),
    read: s.ask
      ? s.saved < 0
        ? "No approved answer"
        : "Preferred language · " + saved
      : same
        ? "Preference approved"
        : "Review the new note",
    note:
      "Saved notes · " +
      Number(s.saved >= 0) +
      ". " +
      (s.ask
        ? s.saved < 0
          ? "An unapproved draft cannot answer this question."
          : "Source · approved note " +
            s.rev +
            " in this tab. " +
            (!same ? "The new draft is still private." : "")
        : "Only approved notes can be retrieved. Drafting a change preserves the previous answer."),
    saved,
  };
}
const rows = 8,
  cols = 14,
  start = 6 * cols + 1,
  end = cols + 12,
  defaultWalls = [
    4, 18, 32, 46, 60, 74, 37, 51, 65, 79, 93, 107, 55, 17, 82, 83, 12, 29,
  ];
export function plan(walls: number[]) {
  const cost = new Map([[start, 0]]),
    prev = new Map(),
    open = [start],
    seen = new Set<number>(),
    h = (i: number) =>
      abs((i % cols) - (end % cols)) + abs(Math.floor(i / cols) - 1);
  while (open.length) {
    open.sort(
      (a, b) =>
        cost.get(a)! + h(a) - cost.get(b)! - h(b) || h(a) - h(b) || a - b,
    );
    const i = open.shift()!;
    if (seen.has(i)) continue;
    seen.add(i);
    if (i === end) {
      const route = [i];
      while (route[0] !== start) route.unshift(prev.get(route[0]));
      return { route, seen };
    }
    for (const v of [i + 1, i - 1, i + cols, i - cols]) {
      if (
        v < 0 ||
        v >= rows * cols ||
        abs((i % cols) - (v % cols)) > 1 ||
        walls.includes(v) ||
        seen.has(v)
      )
        continue;
      const g = cost.get(i)! + 1;
      if (g < (cost.get(v) ?? Infinity)) {
        cost.set(v, g);
        prev.set(v, i);
        open.push(v);
      }
    }
  }
  return { route: [], seen };
}
export function city(s: Inputs["city"]) {
  const { route, seen } = plan(s.walls),
    c = tone[4],
    x = (i: number) => 60 + 40 * (i % cols),
    y = (i: number) => 40 + 40 * Math.floor(i / cols);
  let art = seq(rows * cols, (i) => {
    const X = x(i),
      Y = y(i);
    const wall = s.walls.includes(i);
    return (
      rect(
        X - 18,
        Y - 18,
        36,
        36,
        wall ? "#52647b" : seen.has(i) ? "#193c41" : "#102434",
        s.cursor === i ? warm : "#243e50",
        5,
        1,
        s.cursor === i ? 3 : 1,
      ) + (wall ? line(X - 7, Y + 7, X + 7, Y - 7, "#899ab2", 2) : "")
    );
  });
  const original = plan(defaultWalls).route;
  if (s.walls.includes(89))
    art +=
      rect(x(89) - 15, y(89) - 15, 30, 30, "#7e4239", warm, 4) +
      plus(x(89), y(89), 8);
  art +=
    '<path fill="none" stroke="' +
    warm +
    '" stroke-width="3" stroke-dasharray="7 6" d="' +
    original
      .map((i, n) => (n ? "L" : "M") + (x(i) - 5) + " " + (y(i) - 5))
      .join("") +
    '"/>';
  if (route.length)
    art += path(
      route.map((i, n) => (n ? "L" : "M") + x(i) + " " + y(i)).join(""),
      c,
      4,
    );
  for (const i of route) art += dot(x(i), y(i), 3, c);
  art +=
    dot(x(end), y(end), 14, warm) +
    dot(x(end), y(end), 6, dark) +
    dot(x(start), y(start), 13, dark, c, 1, 2);
  const index = clip(s.progress, 0, 1) * max(0, route.length - 1),
    i = Math.floor(index),
    j = min(i + 1, route.length - 1);
  if (route.length) {
    const f = index - i,
      xx = x(route[i]) * (1 - f) + x(route[j]) * f,
      yy = y(route[i]) * (1 - f) + y(route[j]) * f;
    art +=
      rect(xx - 14, yy - 11, 28, 22, c, dark, 6, 1, 2) +
      rect(xx - 7, yy - 8, 14, 16, dark) +
      dot(xx, yy, 4, c);
  }
  return {
    svg: shell(4, art, false),
    read: route.length
      ? route.length - 1 + " steps to goal"
      : "No route available",
    note:
      seen.size +
      " cells explored. " +
      (route.length
        ? route.length > original.length
          ? "Detour adds " +
            (route.length - original.length) +
            " steps. The car can still reach the goal."
          : "Mint marks the shortest route. Change any free square to replan."
        : "Clear a path to the amber goal."),
    route,
    seen,
  };
}

export function landing(s: Inputs["drone"]) {
  const pts = [];
  let x = 0,
    sum = 0;
  const dt = 0.025,
    steps = 320;
  for (let i = 0; i <= steps; i++) {
    const t = dt * i,
      tx = 0.13 + (s.speed / 100) * t;
    if (i) {
      const e = tx - x;
      sum = clip(sum + e * dt, -0.25, 0.25);
      x += clip((s.k / 10) * e + (s.integral / 100) * sum, -0.34, 0.34) * dt;
    }
    pts.push({ t, tx, x, h: max(0, min(1, (8 - t) / 4)), err: abs(tx - x) });
  }
  return pts;
}
export function drone(s: Inputs["drone"]) {
  const c = tone[5],
    pts = landing(s),
    idx = round(s.progress * 320),
    p = pts[idx],
    u = (x: number) => 63 + 260 * x,
    tx = u(p.tx),
    x = u(p.x),
    y = 253 - 173 * p.h;
  let art =
    line(30, 307, 610, 307, "#577b91", 2) +
    seq(29, (i) => line(40 + i * 20, 310, 36 + i * 20, 315, "#415069", 1.7));
  art +=
    path(
      `M${x} ${y + 12}L${x - 20 - 78 * p.h} 277H${x + 20 + 78 * p.h}Z`,
      c,
      1,
      "#193747",
      0.45,
    ) + line(x, y + 18, x, 278, c, 1, 0.8, "4 6");
  art += path(
    pts
      .slice(0, idx + 1)
      .map((v, i) => (i ? "L" : "M") + fmt(u(v.x)) + " " + fmt(253 - 173 * v.h))
      .join(""),
    c,
    2,
  );
  art +=
    rect(tx - 37, 277, 74, 18, "#ce8854", warm, 5) +
    dot(tx - 22, 300, 8, dark, muted, 1, 2) +
    dot(tx + 22, 300, 8, dark, muted, 1, 2) +
    line(tx - 15, 276, tx + 15, 276, warm, 4);
  art +=
    path(
      `M${x - 32} ${y - 12}l14 12h36l14 -12M${x - 8} ${y}l-10 18M${x + 8} ${y}l10 18`,
      off,
      4,
    ) +
    rect(x - 16, y - 8, 32, 19, "#5d93b2", off, 6) +
    dot(x, y + 3, 6, dark, c);
  for (const i of [-1, 1]) {
    const xx = x + i * 32;
    art +=
      dot(xx, y - 12, 5, c) +
      line(xx - 19, y - 16, xx + 19, y - 16, c, 4) +
      line(xx - 14, y - 21, xx + 14, y - 21, off, 1, 0.6);
  }
  art +=
    line(tx, 326, x, 326, warm, 2) +
    dot(x, 326, 3, c) +
    dot(tx, 326, 3, warm) +
    txt(596, 39, p.t.toFixed(2) + " s", off, 22, "end") +
    txt(
      596,
      62,
      p.t < 4 ? "TRACK" : p.t < 8 ? "DESCEND" : "TOUCHDOWN",
      c,
      15,
      "end",
    );
  return {
    svg: shell(5, art),
    read: (p.err * 100).toFixed(1) + " cm horizontal error",
    note:
      idx === 320
        ? p.err <= 0.05
          ? "Within the 5 cm target."
          : "Outside the 5 cm target. Try a different gain."
        : "The drone tracks for 4 s, then descends for 4 s. The amber platform moves at " +
          s.speed +
          " cm/s.",
    final: pts[320].err,
  };
}
// Quadratic least squares with pivoting on equally spaced synthetic observations.
function fit(points: number[][]) {
  const pow = (n: number) => points.reduce((a, [x]) => a + x ** n, 0);
  const A = [0, 1, 2].map((i) => [
    pow(i),
    pow(i + 1),
    pow(i + 2),
    points.reduce((a, [x, y]) => a + y * x ** i, 0),
  ]);
  for (let i = 0; i < 3; i++) {
    let m = i;
    for (let j = i + 1; j < 3; j++) if (abs(A[j][i]) > abs(A[m][i])) m = j;
    [A[i], A[m]] = [A[m], A[i]];
    const z = A[i][i];
    for (let j = i; j <= 3; j++) A[i][j] /= z;
    for (let k = 0; k < 3; k++) {
      if (k === i) continue;
      const f = A[k][i];
      for (let j = i; j <= 3; j++) A[k][j] -= f * A[i][j];
    }
  }
  return (x: number) => A[0][3] + A[1][3] * x + A[2][3] * x * x;
}
export function goalie(s: Inputs["goalie"]) {
  const c = tone[6],
    r = random(103),
    truth = (t: number) => 55 + s.rise * t - 142 * t * t;
  const samples = Array.from({ length: s.samples }, (_, i) => [
    0.052 * i,
    truth(0.052 * i) + (r() - 0.5) * s.noise * 2,
  ]);
  const predictor = fit(samples),
    target = truth(1),
    guess = predictor(1),
    err = abs(guess - target),
    stop = clip(guess, 12, 248);
  const x = (t: number) => 54 + 491 * t,
    y = (h: number) => 304 - h;
  const curve = (f: (v: number) => number) =>
    seq(
      81,
      (i) =>
        (i ? "L" : "M") +
        fmt(x(i / 80)) +
        " " +
        fmt(y(clip(f(i / 80), -28, 292))),
    );
  let art =
    line(28, 304, 604, 304, muted, 1.4) +
    line(545, 35, 545, 304, muted, 1, 0.7, "5 5");
  art += path(curve(truth), "#497086", 2) + path(curve(predictor), c, 2.5);
  for (const [t, z] of samples) art += dot(x(t), y(z), 5, dark, off, 1, 1.7);
  const paddle = 130 + (stop - 130) * clip((s.progress - 0.15) / 0.85, 0, 1);
  art +=
    line(530, y(stop), 585, y(stop), warm, 2, 1, "5 5") +
    line(573, 304, 573, y(paddle), "#587a8b", 7) +
    line(548, y(paddle), 573, y(paddle), "#91a8b7", 7) +
    line(547, y(paddle) - 16, 547, y(paddle) + 16, c, 11) +
    dot(547, y(target), 5, good);
  art +=
    glow(x(s.progress), y(truth(s.progress)), off, 9) +
    txt(42, 38, "○  Samples", off, 16, "start") +
    txt(212, 38, "━  Fit", c, 16, "start") +
    txt(333, 38, "●  Actual crossing", good, 16, "start");
  art +=
    txt(42, 337, s.samples + " observed points", muted, 15, "start") +
    txt(587, 337, "Goal plane", muted, 15, "end");
  return {
    svg: shell(6, art),
    read:
      (abs(stop - target) <= 16 ? "Block" : "Miss") +
      " · " +
      err.toFixed(1) +
      " px prediction error",
    note:
      "Predicted crossing " +
      guess.toFixed(1) +
      " px · paddle " +
      stop.toFixed(1) +
      " px · actual " +
      target.toFixed(1) +
      " px. The paddle has limited travel.",
    err,
    stop,
    target,
    blocked: abs(stop - target) <= 16,
  };
}
const series = [
  -0.8, 0.45, -0.19, 0.72, 1.23, -0.58, 0.9, -1.1, 0.42, -0.7, -1.35, 0.46, 1.1,
  0.68, -0.32, 1.5, -0.85, 0.74,
];
export function forecast(s: Inputs["forecast"]) {
  const c = tone[7],
    actual = series.slice(3),
    gate = s.gate / 100;
  const pred = actual.map((_, i) => {
    const a = series[i],
      b = series[i + 1],
      v = series[i + 2];
    return ((1 - gate) * (a + b)) / 2 + gate * v;
  });
  const changed = pred.map(
    (v, i) =>
      Math.sign(v) !==
      Math.sign(0.215 * (series[i] + series[i + 1]) + 0.57 * series[i + 2]),
  );
  const n = actual.filter((v, i) => v * pred[i] > 0).length;
  const x = (i: number) => 53 + (539 * i) / (pred.length - 1),
    y = (v: number) => 181 - v * 76;
  const trace = (arr: number[]) =>
    arr.map((v, i) => (i ? "L" : "M") + fmt(x(i)) + " " + fmt(y(v))).join("");
  let art = txt(49, 32, "Synthetic weekly returns", off, 17, "start");
  for (const v of [-1, 0, 1])
    art +=
      line(50, y(v), 597, y(v), muted, 1, v ? 0.27 : 0.75, "4 5") +
      txt(40, y(v) + 5, v + "%", muted, 13, "end");
  art +=
    path(trace(actual), "#80ddda", 2, "none", 0.89) + path(trace(pred), c, 3);
  for (let i = 0; i < pred.length; i++) {
    art +=
      (changed[i] ? dot(x(i), y(pred[i]), 10, "none", warm, 1, 2) : "") +
      dot(x(i), y(actual[i]), 4, "#80ddda") +
      dot(x(i), y(pred[i]), 5, dark, c, 1, 2.5) +
      rect(
        x(i) - 9,
        305,
        18,
        6,
        pred[i] * actual[i] > 0 ? good : warm,
        "none",
        2,
      );
  }
  art +=
    txt(52, 340, "Direction matches", muted, 14, "start") +
    txt(590, 340, "Week 15", muted, 14, "end") +
    txt(592, 32, "● Observed", good, 15, "end") +
    txt(463, 32, "○ Estimate", c, 15, "end");
  return {
    svg: shell(7, art),
    read: n + " / 15 directions matched",
    note:
      ((100 * n) / 15).toFixed(1) +
      "% directional accuracy. The latest week gets " +
      s.gate +
      "% weight. The previous two share the rest. Green ticks show correct signs. This fixed example uses synthetic returns.",
    n,
    pred,
    actual,
    changed,
    mae:
      pred.reduce((sum, v, i) => sum + abs(v - actual[i]), 0) / actual.length,
  };
}

export const initial = {
  sphere: { yaw: 15, pitch: 17, fov: 37, sensor: false, speed: 30 },
  rfq: { size: 32, offer: 1, qty: 4, approved: false },
  arm: { x: 159, y: 112, flip: false, manual: false, shoulder: 64, elbow: -67 },
  memory: { choice: 0, saved: -1, rev: 0, ask: false },
  city: { walls: defaultWalls, progress: 0, cursor: -1 },
  drone: { speed: 15, k: 14, integral: 32, progress: 0.7 },
  goalie: { rise: 224, noise: 5, samples: 11, progress: 0.46 },
  forecast: { gate: 57 },
};
export type Inputs = typeof initial;
export type Model = keyof Inputs;
export const models = {
  sphere,
  rfq,
  arm,
  memory,
  city,
  drone,
  goalie,
  forecast,
};
export function editGrid(s: Inputs["city"], v: number) {
  if (v < 0 || v >= rows * cols || v === start || v === end) return s;
  return {
    ...s,
    walls: s.walls.includes(v)
      ? s.walls.filter((a) => a !== v)
      : [...s.walls, v],
    progress: 0,
  };
}
export function block(s: Inputs["city"]) {
  const p = plan(s.walls).route;
  return p.length > 2
    ? editGrid(s, p[Math.max(1, Math.floor(p.length / 4))])
    : s;
}
export function quote(s: Inputs["rfq"], change: Partial<Inputs["rfq"]>) {
  const next = { ...s, ...change, approved: false };
  return { ...next, approved: change.approved === true && rfq(next).valid };
}
export function remember(
  s: Inputs["memory"],
  action: "save" | "forget" | "ask" | number,
) {
  if (action === "save")
    return {
      ...s,
      saved: s.choice,
      rev: s.rev + Number(s.saved !== s.choice),
      ask: false,
    };
  if (action === "ask") return { ...s, ask: true };
  if (action === "forget") return { ...s, saved: -1, ask: false };
  return { ...s, choice: action, ask: false };
}
export function renderModel<K extends Model>(
  key: K,
  state: Inputs[K],
): { svg: string; read: string; note: string } {
  const draw: (s: Inputs[K]) => { svg: string; read: string; note: string } =
    models[key] as (s: Inputs[K]) => {
      svg: string;
      read: string;
      note: string;
    };
  return draw(state);
}
