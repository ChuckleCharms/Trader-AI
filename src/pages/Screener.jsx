import React, { useMemo, useState } from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import Table from "../components/Table.jsx";

export default function Screener({ market }) {
  const [minMove, setMinMove] = useState(1.0);
  const rows = useMemo(() => {
    return Object.values(market)
      .filter((r) => Math.abs(r.chgPct) >= minMove)
      .sort((a, b) => Math.abs(b.chgPct) - Math.abs(a.chgPct));
  }, [market, minMove]);

  return (
    <div className="ta-grid">
      <Card
        title="Screener + Signals"
        right={<Badge>Live</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row">
          <Btn variant="primary">Run Scan</Btn>
          <Btn>Save Preset</Btn>
          <Btn>Alert Rules</Btn>
          <Btn>Export CSV</Btn>
          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Min move (%):
          </span>
          <input
            className="ta-input"
            style={{ minWidth: 120 }}
            value={minMove}
            onChange={(e) => setMinMove(Number(e.target.value || 0))}
          />
        </div>
      </Card>

      <div style={{ gridColumn: "span 12" }}>
        <Card title="Results" right={<Badge>{rows.length}</Badge>}>
          <Table
            columns={[
              { key: "symbol", label: "Symbol" },
              {
                key: "price",
                label: "Price",
                render: (r) => r.price.toFixed(r.price > 10 ? 2 : 4),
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
                key: "signal",
                label: "Signal",
                render: (r) => (
                  <span className="ta-badge">
                    {Math.abs(r.chgPct) > 2.5 ? "Breakout" : "Momentum"}
                  </span>
                ),
              },
              {
                key: "act",
                label: "Action",
                render: () => (
                  <div className="ta-row">
                    <Btn>Chart</Btn>
                    <Btn>Order</Btn>
                    <Btn>Alert</Btn>
                  </div>
                ),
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
