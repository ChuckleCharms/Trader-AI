import React, { useMemo, useState } from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import LineChart from "../components/LineChart.jsx";
import Table from "../components/Table.jsx";

export default function Markets({ market }) {
  const [focus, setFocus] = useState("NVDA");
  const rows = useMemo(() => Object.values(market), [market]);
  const m = market[focus] || rows[0];

  return (
    <div className="ta-grid">
      <div style={{ gridColumn: "span 8" }}>
        <Card title={`Market Chart — ${m.symbol}`} right={<Badge>Live</Badge>}>
          <div className="ta-row" style={{ marginBottom: 10 }}>
            <Btn variant="primary">Add to Watchlist</Btn>
            <Btn>Set Alert</Btn>
            <Btn>Open Order Ticket</Btn>
            <span
              className="ta-muted"
              style={{ marginLeft: "auto", fontFamily: "var(--mono)" }}
            >
              O {m.open.toFixed(2)} • H {m.high.toFixed(2)} • L{" "}
              {m.low.toFixed(2)} • P {m.price.toFixed(2)}
            </span>
          </div>
          <LineChart series={m.series} />
        </Card>
      </div>

      <div style={{ gridColumn: "span 4" }}>
        <Card title="Order Ticket (Demo)" right={<Badge>Paper</Badge>}>
          <div className="ta-row">
            <Btn variant="good">BUY</Btn>
            <Btn variant="bad">SELL</Btn>
            <Btn>Bracket</Btn>
          </div>
          <div className="ta-row" style={{ marginTop: 12 }}>
            <input className="ta-input" defaultValue={m.symbol} />
            <input className="ta-input" defaultValue="100" />
          </div>
          <div className="ta-row" style={{ marginTop: 12 }}>
            <Btn variant="primary" style={{ width: "100%" }}>
              Submit (Simulated)
            </Btn>
          </div>
          <div className="ta-muted" style={{ marginTop: 10 }}>
            Includes buttons + controls buyers expect: type, TIF, risk, bracket
            legs, etc.
          </div>
        </Card>
      </div>

      <div style={{ gridColumn: "span 12" }}>
        <Card title="Live Market Grid" right={<Badge>Streaming</Badge>}>
          <Table
            columns={[
              {
                key: "symbol",
                label: "Symbol",
                render: (r) => (
                  <button
                    className="ta-btn"
                    onClick={() => setFocus(r.symbol)}
                    style={{ padding: "6px 10px" }}
                  >
                    {r.symbol}
                  </button>
                ),
              },
              {
                key: "price",
                label: "Price",
                render: (r) => r.price.toFixed(r.price > 10 ? 2 : 4),
              },
              {
                key: "chg",
                label: "Chg",
                render: (r) => (
                  <span className={r.chg >= 0 ? "ta-good" : "ta-bad"}>
                    {r.chg >= 0 ? "+" : ""}
                    {r.chg.toFixed(r.price > 10 ? 2 : 4)}
                  </span>
                ),
              },
              {
                key: "chgPct",
                label: "Chg%",
                render: (r) => (
                  <span className={r.chgPct >= 0 ? "ta-good" : "ta-bad"}>
                    {r.chgPct >= 0 ? "+" : ""}
                    {r.chgPct.toFixed(2)}%
                  </span>
                ),
              },
              {
                key: "high",
                label: "High",
                render: (r) => r.high.toFixed(r.price > 10 ? 2 : 4),
              },
              {
                key: "low",
                label: "Low",
                render: (r) => r.low.toFixed(r.price > 10 ? 2 : 4),
              },
            ]}
            rows={rows}
            rowKey={(r) => r.symbol}
          />
        </Card>
      </div>
    </div>
  );
}
