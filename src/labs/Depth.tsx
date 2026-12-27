"use client";
import { Component, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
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
export default function Depth({ state }: { state: Inputs["sphere"] }) {
  const [lost, setLost] = useState(() => !window.WebGL2RenderingContext);
  if (lost) return fallback;
  return (
    <Boundary>
      <p>
        Drag to inspect the camera volume from outside. Rotation and tilt adjust
        the stars.
      </p>
      <div className="depthCanvas">
        <Canvas
          dpr={[1, 1.5]}
          frameloop="demand"
          camera={{ position: [1.6, 0.9, 2.6], fov: 44 }}
          fallback={fallback}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              "webglcontextlost",
              () => setLost(true),
              { once: true },
            );
            if (gl.getContext().isContextLost()) setLost(true);
            else gl.domElement.dataset.ready = "true";
          }}
        >
          <Field state={state} />
        </Canvas>
      </div>
    </Boundary>
  );
}
