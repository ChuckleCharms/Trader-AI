import React, { useEffect, useMemo, useState } from "react";

const picks = ["AAPL", "MSFT", "NVDA", "TSLA", "AMZN", "SPY", "AMD", "META"];
const expiries = ["W1", "W2", "M1", "Q1"];

function r(a, b) {
  return a + Math.random() * (b - a);
}
function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function OptionsFlowTape() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const t = setInterval(() => {
      const sym = picks[Math.floor(Math.random() * picks.length)];
      const side = Math.random() > 0.5 ? "CALL" : "PUT";
      const size = Math.round(r(120, 2400));
      const strike = Math.round(r(80, 600));
      const exp = expiries[Math.floor(Math.random() * expiries.length)];
      const premium = (size * r(40, 220)).toFixed(0);

      const it = {
        id: uid(),
        ts: Date.now(),
        sym,
        side,
        size,
        strike,
        exp,
        premium,
      };
      setItems((x) => [it, ...x].slice(0, 18));
    }, 1400);

    return () => clearInterval(t);
  }, []);

  const rows = useMemo(() => items, [items]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        maxHeight: 380,
        overflow: "auto",
        paddingRight: 2,
      }}
    >
      {rows.map((rw) => {
        const up = rw.side === "CALL";
        return (
          <div
            key={rw.id}
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              padding: "10px 10px",
              border: "1px solid rgba(255,255,255,.06)",
              background: "rgba(0,0,0,.18)",
              borderRadius: 14,
              minWidth: 0, // ✅ allow shrink
            }}
          >
            <div style={{ fontFamily: "var(--mono)", minWidth: 64 }}>
              {rw.sym}
            </div>
            <div
              className={up ? "ta-good" : "ta-bad"}
              style={{ fontFamily: "var(--mono)", minWidth: 52 }}
            >
              {rw.side}
            </div>
            <div
              className="ta-muted"
              style={{ fontFamily: "var(--mono)", minWidth: 44 }}
            >
              {rw.exp}
            </div>

            {/* ✅ middle section can shrink without pushing wide */}
            <div
              className="ta-muted"
              style={{
                fontFamily: "var(--mono)",
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {rw.strike} strike
            </div>

            <div
              style={{
                marginLeft: "auto",
                fontFamily: "var(--mono)",
                whiteSpace: "nowrap",
              }}
            >
              {rw.size} • ${rw.premium}
            </div>
          </div>
        );
      })}
    </div>
  );
}
