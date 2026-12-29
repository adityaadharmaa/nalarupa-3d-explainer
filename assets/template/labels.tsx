import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export interface CalloutLabelProps {
  text: string;
  startFrame: number;
  endFrame: number;
  /** Posisi pil dalam persentase layar (zona aman y: 24% - 70%) */
  pillX: number;
  pillY: number;
  /** Titik anchor komponen 3D dalam persentase layar */
  anchorX: number;
  anchorY: number;
}

/**
 * labels.tsx — Yellow Pill Callout Nalarupa Lab (V2.3.0)
 * - Latar #FDE047, teks kapital #111827, garis penunjuk + titik anchor ke komponen fisik
 */
export const CalloutLabel: React.FC<CalloutLabelProps> = ({
  text,
  startFrame,
  endFrame,
  pillX,
  pillY,
  anchorX,
  anchorY,
}) => {
  const frame = useCurrentFrame();

  if (frame < startFrame || frame > endFrame) {
    return null;
  }

  const fadeIn = interpolate(frame, [startFrame, startFrame + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [endFrame - 8, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);

  const scale = interpolate(frame, [startFrame, startFrame + 10], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const x1 = (pillX / 100) * 1080;
  const y1 = (pillY / 100) * 1920;
  const x2 = (anchorX / 100) * 1080;
  const y2 = (anchorY / 100) * 1920;

  return (
    <div style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="#FDE047"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={x2} cy={y2} r={8} fill="#FDE047" stroke="#111827" strokeWidth={3} />
      </svg>

      <div
        style={{
          position: "absolute",
          left: `${pillX}%`,
          top: `${pillY}%`,
          transform: `translate(-50%, -50%) scale(${scale})`,
          backgroundColor: "#FDE047",
          color: "#111827",
          padding: "10px 22px",
          borderRadius: 999,
          fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.45)",
        }}
      >
        {text}
      </div>
    </div>
  );
};
