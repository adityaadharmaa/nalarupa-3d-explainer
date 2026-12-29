import React from "react";
import { AbsoluteFill } from "remotion";

export interface OverlayProps {
  line1: string;
  line2: string;
  children?: React.ReactNode;
}

/**
 * Overlay.tsx — Nalarupa Lab Standard UI (V2.3.0)
 * - Judul statis 2 baris pada top 11% (64px, kontras tinggi dengan drop shadow gelap)
 * - Slot children untuk Yellow Pill Callouts pada zona aman Y = 23%–72%
 */
export const Overlay: React.FC<OverlayProps> = ({ line1, line2, children }) => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: "11%",
          left: "6%",
          right: "6%",
          textAlign: "center",
          fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.12,
          letterSpacing: "-0.015em",
          textTransform: "uppercase",
          textShadow: "0 4px 18px rgba(0, 0, 0, 0.88), 0 1px 4px rgba(0, 0, 0, 0.95)",
        }}
      >
        <div style={{ color: "#FFFFFF" }}>{line1}</div>
        <div style={{ color: "#FDE047", marginTop: 4 }}>{line2}</div>
      </div>
      {children}
    </AbsoluteFill>
  );
};
