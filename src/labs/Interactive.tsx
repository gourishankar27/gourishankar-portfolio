"use client";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type PointerEvent,
} from "react";
import dynamic from "next/dynamic";
import {
  models,
  block,
  editGrid,
  quote,
  remember,
  type Model,
  type Inputs,
} from "./models";
import {
  Sessions,
  Mode,
  Comparison,
  Share,
  useExperiment,
  type Session,
} from "./Session";
import { Sources, ErrorPlot, Weeks } from "./Readouts";
import { pose } from "./kinematics";
import { observation } from "./optics";
import type { Demo } from "./catalog";

const Depth = dynamic(() => import("./Depth"), {
  ssr: false,
  loading: () => <p>Loading depth view…</p>,
});
type Figure = { svg: string; read: string; note: string };
type Point = { x: number; y: number };
function point(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * 640) / r.width,
    y: ((e.clientY - r.top) * 360) / r.height,
  };
}
function clamp(x: number, min: number, max: number) {
  return Math.round(Math.max(min, Math.min(max, x)));
}
function Range({
  id,
  label,
  value,
  min,
  max,
  unit = "",
  factor = 1,
  change,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  factor?: number;
  change: (n: number) => void;
}) {
  const display =
    (value * factor).toFixed(factor === 1 ? 0 : factor === 0.01 ? 2 : 1) + unit;
  return (
    <label className="range" htmlFor={id}>
      <span>
        {label}
        <output aria-live="off" htmlFor={id}>
          {display}
        </output>
      </span>
      <input
        type="range"
        id={id}
        min={min}
        max={max}
        value={value}
        aria-label={label}
        aria-valuetext={display}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}
function Options({
  label,
  values,
  selected,
  choose,
}: {
  label: string;
  values: [number, string][];
  selected: number;
  choose: (v: number) => void;
}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="options">
        {values.map(([n, text]) => (
          <button
            key={n}
            aria-pressed={selected === n}
            onClick={() => choose(n)}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
type Gesture = {
  move?: (p: Point, delta: Point) => void;
  arrows?: (dx: number, dy: number) => void;
  place?: () => void;
  description?: string;
};
// Keep the static diagram and reading available before React can handle input.
const subscribe = () => () => {};
const interactive = () => true;
const staticView = () => false;
function Frame({
  demo,
  figure,
  children,
  session,
  gesture = {},
  running,
  extra,
}: {
  demo: Demo;
  figure: Figure;
  children: ReactNode;
  gesture?: Gesture;
  running?: boolean;
  extra?: ReactNode;
  session: Session;
}) {
  const origin = useRef<Point | null>(null);
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (!origin.current) return;
    const p = point(e);
    gesture.move?.(p, { x: p.x - origin.current.x, y: p.y - origin.current.y });
    origin.current = p;
  };
  const grid = demo.model === "city";
  const ready = useSyncExternalStore(subscribe, interactive, staticView);
  return (
    <section
      className="lab"
      id="demo"
      tabIndex={-1}
      aria-label={demo.access || demo.lab}
    >
      <Mode session={session} ready={ready} />
      <div className="viewer">
        <div
          id="stage"
          role="group"
          tabIndex={ready && gesture.arrows ? 0 : undefined}
          aria-label={
            demo.lab +
            ". " +
            (gesture.description ??
              (gesture.arrows ? "Use arrow keys to adjust." : ""))
          }
          className={
            "viewport " + (grid ? "gridmap" : gesture.move ? "draggable" : "")
          }
          onPointerDown={(e) => {
            if (!gesture.move || e.button !== 0) return;
            origin.current = point(e);
            if (!grid) e.currentTarget.setPointerCapture(e.pointerId);
            drag(e);
            if (grid) origin.current = null;
          }}
          onPointerMove={drag}
          onLostPointerCapture={() => (origin.current = null)}
          onPointerCancel={() => (origin.current = null)}
          onKeyDown={(e) => {
            if (!gesture.arrows) return;
            if (gesture.place && [" ", "Enter"].includes(e.key)) {
              e.preventDefault();
              gesture.place();
              return;
            }
            const dir: Record<string, number[]> = {
              ArrowUp: [0, -1],
              ArrowDown: [0, 1],
              ArrowLeft: [-1, 0],
              ArrowRight: [1, 0],
            };
            if (dir[e.key]) {
              e.preventDefault();
              gesture.arrows(dir[e.key][0], dir[e.key][1]);
            }
          }}
        >
          {/* Only the local numeric models generate markup. No Markdown or visitor text enters SVG. */}
          <div
            className="drawing"
            dangerouslySetInnerHTML={{ __html: figure.svg }}
          />
        </div>
        <div className="display">
          <b id="reading">{figure.read}</b>
          <p id="note">{figure.note}</p>
        </div>
        <Comparison session={session} running={running} />
        {extra}
      </div>
      <div className="controls">
        <p className="cap">Interactive demo</p>
        <h2>{demo.lab}</h2>
        <p>{demo.hint}</p>
        <noscript>
          <p>
            This is the initial model reading. Enable JavaScript to adjust the
            simulation.
          </p>
        </noscript>
        <fieldset
          disabled={!ready}
          aria-label="Experiment controls"
          style={{ display: "contents" }}
        >
          {children}
          <button
            className="secondary reset"
            onClick={() => session.start(false)}
          >
            Reset
          </button>
          <Share session={session} />
        </fieldset>
        <span role="status" className="sr">
          {!running && figure.read + " · " + figure.note}
        </span>
      </div>
    </section>
  );
}

// Animation advances only on request. Hidden tabs skip elapsed time.
function usePlayback(
  duration: number,
  advance: (progress: number) => void,
  reducedStep = 1,
) {
  const [mode, set] = useState<"idle" | "running" | "paused">("idle");
  const elapsed = useRef(0);
  const callback = useRef(advance);
  useEffect(() => {
    callback.current = advance;
  }, [advance]);
  useEffect(() => {
    if (mode !== "running") return;
    let active = false;
    function visibility() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (active && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      visibility();
    });
    const stage = document.getElementById("demo");
    if (stage) observer.observe(stage);
    let frame = 0,
      previous = 0;
    const tick = (time: number) => {
      if (document.hidden || !active) previous = 0;
      else if (!previous || time - previous >= 33) {
        elapsed.current += previous ? Math.min(100, time - previous) : 0;
        previous = time;
        const t = Math.min(1, elapsed.current / duration);
        callback.current(t);
        if (t === 1) {
          set("idle");
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [mode, duration]);
  return {
    running: mode === "running",
    stop: () => set("idle"),
    play: (label: string, disabled = false) => (
      <button
        className="primary"
        disabled={disabled}
        onClick={() => {
          if (mode === "running") {
            set("paused");
            return;
          }
          if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
            advance(reducedStep);
            set("idle");
            return;
          }
          if (mode !== "paused") {
            elapsed.current = 0;
            advance(0);
          }
          set("running");
        }}
      >
        {mode === "running" ? "Pause" : mode === "paused" ? "Resume" : label}
      </button>
    ),
  };
}
type Props = { demo: Demo };
function Sphere({ demo }: Props) {
  const [s, set, session] = useExperiment("sphere"),
    measurement = observation(s.speed),
    [depth, show] = useState(false);
  const start = useRef(s.yaw);
  const anim = usePlayback(
    360000 / Math.max(1, s.speed),
    (t) => {
      if (!t || matchMedia("(prefers-reduced-motion: reduce)").matches)
        start.current = s.yaw;
      set((v) => ({
        ...v,
        yaw: ((Math.round(start.current + t * 360) + 540) % 360) - 180,
      }));
    },
    1 / 12,
  );
  function update(diff: Partial<Inputs["sphere"]>) {
    anim.stop();
    set((v) => ({ ...v, ...diff }));
  }
  function rotate(dx: number, dy: number) {
    anim.stop();
    set((v) => ({
      ...v,
      yaw: ((Math.round(v.yaw + dx) + 900) % 360) - 180,
      pitch: clamp(v.pitch - dy, -65, 65),
    }));
  }
  return (
    <Frame
      demo={demo}
      running={anim.running}
      session={session}
      figure={models.sphere(s)}
      gesture={{
        move: (_, d) => rotate(d.x * 0.75, d.y * 0.65),
        arrows: (x, y) => rotate(x * 3, y * 3),
      }}
      extra={<>{depth && <Depth state={s} />}</>}
    >
      <Range
        id="yaw"
        label="Rotation"
        min={-180}
        max={180}
        value={s.yaw}
        unit="°"
        change={(yaw) => update({ yaw })}
      />
      <Range
        id="pitch"
        label="Tilt"
        min={-65}
        max={65}
        value={s.pitch}
        unit="°"
        change={(pitch) => update({ pitch })}
      />
      <Range
        id="fov"
        label="Frame width"
        min={20}
        max={65}
        value={s.fov}
        unit="%"
        change={(fov) => update({ fov })}
      />
      <Range
        id="angular"
        label="Angular speed"
        min={0}
        max={90}
        value={s.speed}
        unit="°/s"
        change={(speed) => update({ speed })}
      />
      <p className="trail">
        Synthetic ray · 40 ms at f = 240 px. Mean offset{" "}
        {measurement.center.toFixed(2)} px → first-order estimate{" "}
        {measurement.extrapolated.toFixed(5)} px. Spread{" "}
        {measurement.spread.toFixed(2)} px.
      </p>
      <div className="run">
        {anim.play("Rotate", !s.speed)}
        <button
          aria-pressed={s.sensor}
          onClick={() => update({ sensor: !s.sensor })}
        >
          {s.sensor ? "Sphere" : "Sensor view"}
        </button>
      </div>
      <button className="textlink depth" onClick={() => show(!depth)}>
        {depth ? "Close 3D view" : "Inspect in 3D"}
      </button>
    </Frame>
  );
}
function Quote({ demo }: Props) {
  const [s, set, session] = useExperiment("rfq"),
    figure = models.rfq(s);
  return (
    <Frame
      session={session}
      demo={demo}
      figure={figure}
      extra={<Sources s={s} />}
    >
      <Options
        label="Requested capacity"
        values={[
          [16, "16 GB"],
          [32, "32 GB"],
        ]}
        selected={s.size}
        choose={(size) => set(quote(s, { size }))}
      />
      <Range
        id="qty"
        label="Units"
        min={1}
        max={10}
        value={s.qty}
        change={(qty) => set(quote(s, { qty }))}
      />
      <Options
        label="Select offer"
        values={[
          [0, "A"],
          [1, "B"],
          [2, "C"],
        ]}
        selected={s.offer}
        choose={(offer) => set(quote(s, { offer }))}
      />
      <div className="run">
        <button
          className="primary"
          disabled={!figure.valid || s.approved}
          onClick={() => set(quote(s, { approved: true }))}
        >
          Approve draft
        </button>
      </div>
    </Frame>
  );
}
function Arm({ demo }: Props) {
  const [s, set, session] = useExperiment("arm");
  const [depth, show] = useState(false);
  const { shoulder, elbow, tipX, tipY } = pose(s);
  function target(x: number, y: number) {
    set({ ...s, x: clamp(x, 36, 270), y: clamp(y, 32, 245) });
  }
  return (
    <Frame
      session={session}
      demo={demo}
      figure={models.arm(s)}
      extra={depth && <Depth arm={s} />}
      gesture={{
        move: (p) => target((p.x - 16) / 0.94 - 215, 283 - (p.y - 4) / 0.94),
        arrows: (dx, dy) => target(s.x + dx * 3, s.y - dy * 3),
      }}
    >
      <Range
        id="x"
        label="Horizontal target"
        min={36}
        max={270}
        unit=" mm"
        value={s.x}
        change={(x) => target(x, s.y)}
      />
      <Range
        id="y"
        label="Vertical target"
        min={32}
        max={245}
        unit=" mm"
        value={s.y}
        change={(y) => target(s.x, y)}
      />
      <div className="run">
        <button
          className="primary"
          aria-pressed={s.flip}
          onClick={() => set({ ...s, manual: false, flip: !s.flip })}
        >
          Flip elbow
        </button>
        <button
          aria-pressed={s.manual}
          onClick={() =>
            set({
              ...s,
              manual: !s.manual,
              shoulder: clamp(shoulder, -30, 130),
              elbow: clamp(elbow, -150, 150),
            })
          }
        >
          {s.manual ? "Solve inverse" : "Set joints"}
        </button>
      </div>
      {s.manual && (
        <>
          <Range
            id="shoulder"
            label="Shoulder"
            min={-30}
            max={130}
            value={s.shoulder}
            unit="°"
            change={(shoulder) => set({ ...s, shoulder })}
          />
          <Range
            id="elbow"
            label="Elbow"
            min={-150}
            max={150}
            value={s.elbow}
            unit="°"
            change={(elbow) => set({ ...s, elbow })}
          />
        </>
      )}
      <p className="trail">
        Tool ({tipX.toFixed(1)}, {tipY.toFixed(1)}) mm · dashed alternative pose
        · mint joint sweep
      </p>
      <button className="textlink depth" onClick={() => show(!depth)}>
        {depth ? "Close 3D view" : "Inspect in 3D"}
      </button>
    </Frame>
  );
}
function Memory({ demo }: Props) {
  const [s, set, session] = useExperiment("memory");
  return (
    <Frame
      session={session}
      demo={demo}
      figure={models.memory(s)}
      extra={
        <p className="trail">
          Fictional note · draft {["Python", "C++", "MATLAB"][s.choice]} → saved{" "}
          {models.memory(s).saved} → retrieved{" "}
          {s.ask ? models.memory(s).saved : "ask to read"}. Links omit all
          notes.
        </p>
      }
    >
      <Options
        label="Draft preference"
        values={[
          [0, "Python"],
          [1, "C++"],
          [2, "MATLAB"],
        ]}
        selected={s.choice}
        choose={(choice) => set(remember(s, choice))}
      />
      <div className="run">
        <button
          className="primary"
          disabled={s.saved === s.choice}
          onClick={() => set(remember(s, "save"))}
        >
          Approve
        </button>
        <button onClick={() => set(remember(s, "ask"))}>Ask ADA</button>
        <button
          disabled={s.saved < 0}
          onClick={() => set(remember(s, "forget"))}
        >
          Forget
        </button>
      </div>
    </Frame>
  );
}
function City({ demo }: Props) {
  const [s, set, session] = useExperiment("city"),
    [history, save] = useState<Inputs["city"][]>([]),
    figure = models.city(s),
    cursor = Math.max(0, s.cursor);
  const anim = usePlayback(
    Math.max(1400, (figure.route.length - 1) * 175),
    (progress) => set((v) => ({ ...v, progress })),
  );
  function change(next: Inputs["city"]) {
    anim.stop();
    if (next.walls !== s.walls) save((h) => [...h.slice(-49), s]);
    set(next);
  }
  function toggle(i: number) {
    change(editGrid({ ...s, cursor: i }, i));
  }
  return (
    <Frame
      demo={demo}
      running={anim.running}
      figure={figure}
      session={session}
      gesture={{
        move: (p) => {
          const x = Math.floor((p.x - 40) / 40),
            y = Math.floor((p.y - 20) / 40);
          if (x >= 0 && x < 14 && y >= 0 && y < 8) toggle(y * 14 + x);
        },
        arrows: (dx, dy) =>
          change({
            ...s,
            cursor:
              clamp((cursor % 14) + dx, 0, 13) +
              14 * clamp(Math.floor(cursor / 14) + dy, 0, 7),
          }),
        place: () => toggle(cursor),
        description:
          "Arrow keys move. Space toggles a wall. Column " +
          ((cursor % 14) + 1) +
          ", row " +
          (Math.floor(cursor / 14) + 1) +
          ". " +
          (s.walls.includes(cursor) ? "Wall" : "Open"),
      }}
    >
      <div className="run">
        <button
          disabled={!figure.route.length}
          onClick={() => change(block(s))}
        >
          Block route
        </button>
        <button onClick={() => change({ ...s, walls: [], progress: 0 })}>
          Clear walls
        </button>
      </div>
      <div className="run">
        {anim.play(s.progress === 1 ? "Replay" : "Drive", !figure.route.length)}
        <button
          disabled={!history.length}
          onClick={() => {
            anim.stop();
            set(history[history.length - 1]);
            save(history.slice(0, -1));
          }}
        >
          Undo
        </button>
      </div>
      <p className="legend">
        Amber dash · original route
        <br />
        Mint line · current route
        <br />
        Shaded green · explored cells
      </p>
    </Frame>
  );
}
function Drone({ demo }: Props) {
  const [s, set, session] = useExperiment("drone");
  const anim = usePlayback(8000, (progress) =>
    set((v) => ({ ...v, progress })),
  );
  function change(diff: Partial<Inputs["drone"]>) {
    anim.stop();
    set({ ...s, ...(session.guided ? { progress: 0 } : {}), ...diff });
  }
  return (
    <Frame
      session={session}
      demo={demo}
      running={anim.running}
      figure={models.drone(s)}
      extra={<ErrorPlot s={s} />}
    >
      <Range
        id="speed"
        label="Platform speed"
        min={0}
        max={20}
        unit=" cm/s"
        value={s.speed}
        change={(speed) => change({ speed })}
      />
      <Range
        id="k"
        label="Proportional gain"
        min={3}
        max={30}
        factor={0.1}
        value={s.k}
        change={(k) => change({ k })}
      />
      <Range
        id="integral"
        label="Integral gain"
        min={0}
        max={80}
        factor={0.01}
        value={s.integral}
        change={(integral) => change({ integral })}
      />
      <Range
        id="progress"
        label="Time"
        min={0}
        max={100}
        factor={0.08}
        unit=" s"
        value={Math.round(s.progress * 100)}
        change={(n) => change({ progress: n / 100 })}
      />
      <div className="run">{anim.play("Run landing")}</div>
    </Frame>
  );
}
function Goalie({ demo }: Props) {
  const [s, set, session] = useExperiment("goalie");
  const anim = usePlayback(1750, (progress) =>
    set((v) => ({ ...v, progress })),
  );
  function change(diff: Partial<Inputs["goalie"]>) {
    anim.stop();
    set({ ...s, progress: 0, ...diff });
  }
  return (
    <Frame
      session={session}
      demo={demo}
      running={anim.running}
      figure={models.goalie(s)}
    >
      <Range
        id="rise"
        label="Launch slope"
        min={132}
        max={300}
        value={s.rise}
        change={(rise) => change({ rise })}
      />
      <Range
        id="noise"
        label="Detection noise"
        min={0}
        max={12}
        unit=" px"
        value={s.noise}
        change={(noise) => change({ noise })}
      />
      <Range
        id="samples"
        label="Observations"
        min={6}
        max={16}
        value={s.samples}
        change={(samples) => change({ samples })}
      />
      <div className="run">{anim.play("Launch ball")}</div>
    </Frame>
  );
}
function Forecast({ demo }: Props) {
  const [s, set, session] = useExperiment("forecast");
  return (
    <Frame
      session={session}
      demo={demo}
      figure={models.forecast(s)}
      extra={<Weeks s={s} />}
    >
      <Range
        id="gate"
        label="Recent weight"
        min={0}
        max={100}
        unit="%"
        value={s.gate}
        change={(gate) => set({ gate })}
      />
      <Options
        label="Compare weights"
        values={[
          [20, "20%"],
          [50, "50%"],
          [80, "80%"],
        ]}
        selected={s.gate}
        choose={(gate) => set({ gate })}
      />
    </Frame>
  );
}
const components = {
  sphere: Sphere,
  rfq: Quote,
  arm: Arm,
  memory: Memory,
  city: City,
  drone: Drone,
  goalie: Goalie,
  forecast: Forecast,
} satisfies Record<Model, React.ComponentType<Props>>;
export default function Interactive({ demo }: Props) {
  const Lab = components[demo.model];
  return (
    <Sessions project={demo.project} preset={demo.preset}>
      <Lab demo={demo} />
    </Sessions>
  );
}
