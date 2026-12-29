import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig } from "remotion";

export interface SceneShellProps {
  backgroundColor?: string;
  children: React.ReactNode;
}

/**
 * Scene.tsx — Kerangka ThreeCanvas Remotion v4 Guardrails (V2.3.0)
 * - Wajib meneruskan width & height dari useVideoConfig() ke ThreeCanvas
 * - Pencahayaan natural berlapis + 1 directional rim light belakang-samping
 * - DILARANG memakai useFrame() di dalam komponen anak; gerakkan semuanya via useCurrentFrame()
 */
export const SceneShell: React.FC<SceneShellProps> = ({
  backgroundColor = "#E6DFD3",
  children,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={[backgroundColor]} />
      <fog attach="fog" args={[backgroundColor, 9, 24]} />

      {/* Pencahayaan Natural Ruangan */}
      <hemisphereLight args={["#FFF8EE", "#8A7E72", 0.95]} />
      <directionalLight
        position={[4.5, 7.5, 5.5]}
        intensity={1.55}
        color="#FFF3E0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      {/* Rim Light Belakang-Samping untuk Siluet Komponen Solid Opaque */}
      <directionalLight position={[-4.5, 5.0, -5.5]} intensity={0.85} color="#CBE8FF" />

      {children}
    </ThreeCanvas>
  );
};
