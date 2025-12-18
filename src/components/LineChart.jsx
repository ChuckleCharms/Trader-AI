import React, { useMemo } from "react";

export default function LineChart({ series, height = 260 }) {
  const { d, min, max, last } = useMemo(() => {
    if (!series?.length) return { d: "", min: 0, max: 1, last: 0 };

    // ✅ Accept: [number], [{v:number}], [{y:number}], [{value:number}]
    const vals = series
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

    if (!vals.length) return { d: "", min: 0, max: 1, last: 0 };

    const min0 = Math.min(...vals);
    const max0 = Math.max(...vals);
    const pad = (max0 - min0) * 0.15 || 1;
    const lo = min0 - pad;
    const hi = max0 + pad;

    const W = 1000;
    const H = 300;

    const sx = (i) => (i / Math.max(1, vals.length - 1)) * W;
    const sy = (v) => H - ((v - lo) / (hi - lo)) * H;

    const d = vals
      .map((v, i) => `${i === 0 ? "M" : "L"} ${sx(i)} ${sy(v)}`)
      .join(" ");

    return { d, min: lo, max: hi, last: vals[vals.length - 1] };
  }, [series]);

  return (
    <div
      className="ta-chart"
      style={{ height, width: "100%", minWidth: 0, overflow: "hidden" }}
    >
      <svg
        viewBox="0 0 1000 300"
        width="100%"
        height="100%"
        preserveAspectRatio="none"
      >
        <defs>
          {/* ✅ unique gradient id per instance to avoid collisions */}
          <linearGradient
            id={`glow-${hashId(series)}`}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0" stopColor="rgba(154,208,255,.45)" />
            <stop offset="1" stopColor="rgba(110,231,168,.15)" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="1000" height="300" fill="rgba(0,0,0,.15)" />

        {gridLines().map((y, i) => (
          <line
            key={i}
            x1="0"
            y1={y}
            x2="1000"
            y2={y}
            stroke="rgba(255,255,255,.06)"
            strokeWidth="1"
          />
        ))}

        {d ? (
          <>
            <path
              d={d}
              fill="none"
              stroke="rgba(154,208,255,.75)"
              strokeWidth="2.2"
            />
            <path
              d={`${d} L 1000 300 L 0 300 Z`}
              fill={`url(#glow-${hashId(series)})`}
              opacity="0.55"
            />
          </>
        ) : null}

        <text
          x="14"
          y="22"
          fill="rgba(207,207,207,.65)"
          fontSize="14"
          fontFamily="ui-monospace, monospace"
        >
          {min.toFixed(2)} → {max.toFixed(2)} • last{" "}
          {Number.isFinite(last) ? last.toFixed(2) : "—"}
        </text>
      </svg>
    </div>
  );
}

function gridLines() {
  return [50, 100, 150, 200, 250];
}

/* Make a stable-ish id so multiple charts don't share the same gradient id */
function hashId(series) {
  try {
    const n = Array.isArray(series) ? series.length : 0;
    const s0 = Array.isArray(series) ? series[0] : "";
    const s1 = Array.isArray(series) ? series[series.length - 1] : "";
    return (
      String(n) +
      "-" +
      String(JSON.stringify(s0)).length +
      "-" +
      String(JSON.stringify(s1)).length
    );
  } catch {
    return "x";
  }
}
