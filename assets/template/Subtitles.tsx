import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { Caption } from "@remotion/captions";

export interface SubtitlesProps {
  captions: Caption[];
  silenceWindowMs?: [number, number];
}

/**
 * Subtitles.tsx — Karaoke Subtitle Nalarupa Lab (V2.3.0)
 * - Posisi bottom 18%, maksimal 2 baris, 3–4 kata per grup
 * - Sorotan kuning (#FDE047) otomatis dilepas selama jeda hening titik balik
 */
export const Subtitles: React.FC<SubtitlesProps> = ({ captions, silenceWindowMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const isSilent =
    silenceWindowMs !== undefined &&
    currentMs >= silenceWindowMs[0] &&
    currentMs <= silenceWindowMs[1];

  if (isSilent || captions.length === 0) {
    return null;
  }

  const chunkSize = 4;
  const chunks: Caption[][] = [];
  for (let i = 0; i < captions.length; i += chunkSize) {
    chunks.push(captions.slice(i, i + chunkSize));
  }

  const activeChunk = chunks.find((group) => {
    const start = group[0].startMs - 80;
    const end = group[group.length - 1].endMs + 160;
    return currentMs >= start && currentMs <= end;
  });

  if (!activeChunk) {
    return null;
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          bottom: "18%",
          left: "8%",
          right: "8%",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 12px",
          fontFamily: "'Open Sans Condensed', 'Plus Jakarta Sans', sans-serif",
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.18,
          textAlign: "center",
          textShadow: "0 4px 16px rgba(0, 0, 0, 0.92), 0 0 6px rgba(0, 0, 0, 0.95)",
        }}
      >
        {activeChunk.map((word, idx) => {
          const isSpoken = currentMs >= word.startMs && currentMs <= word.endMs + 90;
          return (
            <span
              key={`${word.startMs}-${idx}`}
              style={{
                color: isSpoken ? "#FDE047" : "#FFFFFF",
              }}
            >
              {word.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
