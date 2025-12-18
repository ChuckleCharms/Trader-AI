import React, { useMemo } from "react";

export default function Heatmap({ market }) {
  const tiles = useMemo(() => {
    if (!market) return [];

    const groups = [
      {
        name: "MegaCap Tech",
        syms: ["AAPL", "MSFT", "NVDA", "META", "GOOGL", "AMD"],
      },
      { name: "Consumer", syms: ["AMZN", "NFLX", "TSLA"] },
      { name: "Index", syms: ["SPY"] },
      { name: "Crypto", syms: ["BTC-USD", "ETH-USD"] },
      { name: "FX/Commod", syms: ["EURUSD", "USDJPY", "XAUUSD", "OIL"] },
    ];

    return groups.flatMap((g) =>
      g.syms
        .filter((s) => market[s])
        .map((s) => ({ group: g.name, ...market[s] }))
    );
  }, [market]);

  return (
    <div
      style={{
        display: "grid",
        // ✅ responsive: auto-fit prevents overflow
        gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
        gap: 10,
        width: "100%",
        minWidth: 0,
      }}
    >
      {tiles.map((t) => {
        const up = t.chgPct >= 0;
        const mag = Math.min(1, Math.abs(t.chgPct) / 3);
        const bg = up
          ? `rgba(110,231,168,${0.1 + mag * 0.22})`
          : `rgba(255,107,107,${0.1 + mag * 0.22})`;
        const bd = up ? "rgba(110,231,168,.28)" : "rgba(255,107,107,.28)";

        return (
          <div
            key={t.symbol}
            style={{
              borderRadius: 14,
              border: `1px solid ${bd}`,
              background: bg,
              padding: 10,
              minHeight: 74,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minWidth: 0,
            }}
            title={t.group}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                minWidth: 0,
              }}
            >
              <div
                style={{
                  fontFamily: "var(--mono)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t.symbol}
              </div>
              <div
                className={up ? "ta-good" : "ta-bad"}
                style={{ fontFamily: "var(--mono)" }}
              >
                {(up ? "+" : "") + t.chgPct.toFixed(2)}%
              </div>
            </div>

            <div className="ta-muted" style={{ fontFamily: "var(--mono)" }}>
              {fmt(t.price)}
            </div>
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
