import React, { useMemo } from "react";

export default function TickerTape({ market }) {
  const items = useMemo(() => Object.values(market).slice(0, 12), [market]);
  return (
    <div className="ta-tape" title="Simulated live market tape (demo)">
      {items.map((m) => {
        const up = m.chg >= 0;
        return (
          <div className="ta-tapeItem" key={m.symbol}>
            <span className="ta-tapeSym">{m.symbol}</span>
            <span className="ta-tapePx">{fmt(m.price)}</span>
            <span className={"ta-tapeChg " + (up ? "ta-good" : "ta-bad")}>
              {up ? "+" : ""}
              {m.chgPct.toFixed(2)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

function fmt(v) {
  if (v > 1000) return v.toFixed(2);
  if (v > 10) return v.toFixed(2);
  return v.toFixed(4);
}
