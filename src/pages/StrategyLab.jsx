import React, { useMemo, useState } from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import Table from "../components/Table.jsx";

export default function StrategyLab() {
  const [mode, setMode] = useState("Signal Builder");
  const [selected, setSelected] = useState("Momentum-01");

  const strategies = useMemo(
    () => [
      {
        name: "Momentum-01",
        type: "Rules",
        horizon: "1m–15m",
        status: "Active",
        edge: "0.62",
      },
      {
        name: "MeanRevert-07",
        type: "Rules",
        horizon: "5m–1h",
        status: "Paused",
        edge: "0.44",
      },
      {
        name: "Breakout-ATR",
        type: "Rules",
        horizon: "15m–4h",
        status: "Active",
        edge: "0.58",
      },
      {
        name: "AI-Sentiment-02",
        type: "Hybrid",
        horizon: "15m–1d",
        status: "Testing",
        edge: "0.51",
      },
      {
        name: "Flow-Delta-03",
        type: "Flow",
        horizon: "1m–30m",
        status: "Active",
        edge: "0.56",
      },
    ],
    []
  );

  const blocks = useMemo(
    () => [
      {
        k: "Inputs",
        v: "bars_1m, volume, spread, news_sentiment, flow_imbalance",
      },
      { k: "Filters", v: "liquidity_min, volatility_band, regime_filter" },
      {
        k: "Signal",
        v: "zscore_return, MA_cross, breakout_ATR, sentiment_boost",
      },
      { k: "Risk", v: "position_sizing, stop, takeprofit, max_loss_day" },
      { k: "Execution", v: "limit/market, slippage_guard, routing_policy" },
      { k: "Governance", v: "versioning, approvals, audit log, rollback" },
    ],
    []
  );

  return (
    <div className="ta-grid">
      <Card
        title="Strategy Lab"
        right={<Badge>Build</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row">
          <Btn variant="primary" onClick={() => setMode("Signal Builder")}>
            Signal Builder
          </Btn>
          <Btn onClick={() => setMode("Rules Engine")}>Rules Engine</Btn>
          <Btn onClick={() => setMode("Portfolio Logic")}>Portfolio Logic</Btn>
          <Btn onClick={() => setMode("Deployment")}>Deployment</Btn>
          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Mode: <span style={{ fontFamily: "var(--mono)" }}>{mode}</span>
          </span>
        </div>
      </Card>

      <div style={{ gridColumn: "span 5" }}>
        <Card title="Strategies" right={<Badge>{strategies.length}</Badge>}>
          <Table
            columns={[
              {
                key: "name",
                label: "Name",
                render: (r) => (
                  <button
                    className={
                      "ta-btn " + (r.name === selected ? "ta-btnPrimary" : "")
                    }
                    style={{ padding: "7px 10px" }}
                    onClick={() => setSelected(r.name)}
                  >
                    {r.name}
                  </button>
                ),
              },
              { key: "type", label: "Type" },
              { key: "horizon", label: "Horizon" },
              { key: "status", label: "Status" },
            ]}
            rows={strategies}
            rowKey={(r) => r.name}
          />
          <div className="ta-row" style={{ marginTop: 10 }}>
            <Btn variant="primary">New Strategy</Btn>
            <Btn>Duplicate</Btn>
            <Btn>Export</Btn>
          </div>
        </Card>
      </div>

      <div style={{ gridColumn: "span 7" }}>
        <Card title={`Selected: ${selected}`} right={<Badge>Versioned</Badge>}>
          <div className="ta-row">
            <Btn variant="good">Run Paper</Btn>
            <Btn>Open Backtest</Btn>
            <Btn>Stress Test</Btn>
            <Btn>Approve</Btn>
            <Btn variant="primary">Deploy</Btn>
          </div>

          <div className="ta-muted" style={{ marginTop: 12 }}>
            This is the “builder” feel buyers expect: modules, controls,
            governance, and deploy hooks.
          </div>

          <div style={{ marginTop: 12 }}>
            <Table
              columns={[
                { key: "k", label: "Block" },
                { key: "v", label: "Definition" },
              ]}
              rows={blocks}
              rowKey={(r) => r.k}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
