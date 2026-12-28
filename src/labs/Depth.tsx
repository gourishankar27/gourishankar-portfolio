"use client";
import { Component, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { pose, trajectory } from "./kinematics";
import { stars, type Inputs } from "./models";
const fallback = (
  <p role="status">
    3D unavailable. The projected view and all controls still work.
  </p>
);
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? fallback : this.props.children;
  }
}
function Field({ state: s }: { state: Inputs["sphere"] }) {
  const locations: number[] = [],
    colors: number[] = [];
  const a = (s.yaw * Math.PI) / 180,
    b = (s.pitch * Math.PI) / 180;
  for (const [x, y, z] of stars) {
    const u = x * Math.cos(a) + z * Math.sin(a),
      v = z * Math.cos(a) - x * Math.sin(a);
    const Y = y * Math.cos(b) - v * Math.sin(b),
      Z = v * Math.cos(b) + y * Math.sin(b);
    locations.push(u, -Y, Z);
    const inside =
      Z >= 0 && Math.abs(u) <= s.fov / 100 && Math.abs(Y) <= s.fov * 0.0065;
    colors.push(...(inside ? [0.24, 1, 0.83] : [0.36, 0.56, 0.79]));
  }
  return (
    <>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(locations), 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[new Float32Array(colors), 3]}
          />
        </bufferGeometry>
        <pointsMaterial vertexColors size={0.026} />
      </points>
      <mesh>
        <sphereGeometry args={[0.998, 20, 12]} />
        <meshBasicMaterial
          color="#4a829f"
          wireframe
          transparent
          opacity={0.13}
        />
      </mesh>
      <mesh position={[0, 0, 0.5]}>
        <boxGeometry args={[s.fov * 0.02, s.fov * 0.013, 1]} />
        <meshBasicMaterial
          wireframe
          color="#9de5d7"
          transparent
          opacity={0.4}
        />
      </mesh>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping={false}
      />
    </>
  );
}
function Robot({ arm }: { arm: Inputs["arm"] }) {
  const p = pose(arm),
    other = pose({ ...arm, manual: false, flip: !arm.flip });
  function segment(
    x: number,
    y: number,
    X: number,
    Y: number,
    color: string,
    ghost = false,
  ) {
    return (
      <mesh
        position={[(x + X) / 200, (y + Y) / 200, ghost ? -0.12 : 0]}
        rotation={[0, 0, Math.atan2(Y - y, X - x)]}
      >
        <boxGeometry args={[Math.hypot(X - x, Y - y) / 100, 0.135, 0.19]} />
        <meshStandardMaterial
          color={color}
          transparent={ghost}
          opacity={ghost ? 0.35 : 1}
        />
      </mesh>
    );
  }
  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight position={[3, 4, 3]} intensity={2} />
      <group position={[-1, -1, 0]}>
        <axesHelper args={[2.5]} />
        <mesh position={[0, 0, -0.24]}>
          <ringGeometry args={[0.28, 2.32, 72, 1, 0, Math.PI / 2]} />
          <meshBasicMaterial color="#ffbf83" transparent opacity={0.09} />
        </mesh>
        {[other, p].map((v, i) => (
          <group key={i}>
            {segment(0, 0, v.x, v.y, "#e4efff", !i)}
            {segment(v.x, v.y, v.tipX, v.tipY, "#ffb67c", !i)}
          </group>
        ))}
        {[
          [0, 0],
          [p.x, p.y],
          [p.tipX, p.tipY],
        ].map(([x, y], i) => (
          <mesh
            key={i}
            position={[x / 100, y / 100, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.12, 0.12, 0.25, 24]} />
            <meshStandardMaterial color="#94caff" />
          </mesh>
        ))}
        <mesh position={[arm.x / 100, arm.y / 100, 0.15]}>
          <torusGeometry args={[0.15, 0.023, 12, 36]} />
          <meshBasicMaterial color="#ffbf83" />
        </mesh>
        {trajectory(arm).map((v, i) => (
          <mesh key={i} position={[v.tipX / 100, v.tipY / 100, 0.15]}>
            <sphereGeometry args={[0.014, 6, 6]} />
            <meshBasicMaterial color="#8ce7bd" />
          </mesh>
        ))}
      </group>
      <OrbitControls
        enableDamping={false}
        enablePan={false}
        enableZoom={false}
      />
    </>
  );
}
export default function Depth({
  state,
  arm,
}: {
  state?: Inputs["sphere"];
  arm?: Inputs["arm"];
}) {
  const [lost, setLost] = useState(() => !window.WebGL2RenderingContext);
  if (lost) return fallback;
  return (
    <Boundary>
      <p>
        {arm
          ? "Drag to orbit the two-link arm. Red X, green Y, blue Z. Shading shows the first quadrant of reach."
          : "Drag to inspect the camera volume from outside. Rotation and tilt adjust the stars."}
      </p>
      <div className="depthCanvas">
        <Canvas
          dpr={[1, 1.5]}
          frameloop="demand"
          camera={{
            position: arm ? [1.9, 1.4, 4.3] : [1.6, 0.9, 2.6],
            fov: 44,
          }}
          aria-hidden="true"
          onCreated={({ gl }) => {
            gl.domElement.setAttribute("aria-hidden", "true");
            gl.domElement.addEventListener(
              "webglcontextlost",
              () => setLost(true),
              { once: true },
            );
            if (gl.getContext().isContextLost()) setLost(true);
            else gl.domElement.dataset.ready = "true";
          }}
        >
          {arm ? <Robot arm={arm} /> : state && <Field state={state} />}
        </Canvas>
      </div>
    </Boundary>
  );
}
