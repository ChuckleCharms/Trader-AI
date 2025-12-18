import React, { useMemo } from "react";

export default function Sparkline({ series, height = 22 }) {
  const { d, min, max } = useMemo(() => {
    const vals = (series || [])
      .map((p) => {
        if (typeof p === "number") return p;
        if (p && typeof p === "object") {
          if (typeof p.v === "number") return p.v;
          if (typeof p.y === "number") return p.y;
          if (typeof p.value === "number") return p.value;
        }
        return NaN;
      })
      .filter((n) => Number.isFinite(n));

    if (!vals.length) return { d: "", min: 0, max: 1 };

    const min0 = Math.min(...vals);
    const max0 = Math.max(...vals);
    const pad = (max0 - min0) * 0.12 || 1;
    const lo = min0 - pad;
    const hi = max0 + pad;

    const W = 120;
    const H = 30;

    const sx = (i) => (i / Math.max(1, vals.length - 1)) * W;
    const sy = (v) => H - ((v - lo) / (hi - lo)) * H;

    const d = vals
      .map((v, i) => `${i === 0 ? "M" : "L"} ${sx(i)} ${sy(v)}`)
      .join(" ");
    return { d, min: lo, max: hi };
  }, [series]);

  return (
    <div
      style={{
        width: "100%",
        height,
        minWidth: 0,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
      }}
    >
      <svg
        viewBox="0 0 120 30"
        width="100%"
        height={height}
        preserveAspectRatio="none"
        style={{ display: "block" }} // ✅ prevents inline-svg overlap weirdness
      >
        <rect x="0" y="0" width="120" height="30" fill="rgba(0,0,0,.10)" />
        {d ? (
          <path
            d={d}
            fill="none"
            stroke="rgba(154,208,255,.78)"
            strokeWidth="2"
          />
        ) : null}
      </svg>
    </div>
  );
}
