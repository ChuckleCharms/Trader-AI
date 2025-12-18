import React, { useMemo } from "react";
import { Card, Badge, Btn } from "../ui.jsx";
import LineChart from "../components/LineChart.jsx";
import Sparkline from "../components/Sparkline.jsx";
import Table from "../components/Table.jsx";
import Heatmap from "../components/Heatmap.jsx";
import OptionsFlowTape from "../components/OptionsFlowTape.jsx";

export default function Overview({ market, news, system }) {
  const top = useMemo(() => {
    const arr = Object.values(market || {});
    const gain = [...arr].sort((a, b) => b.chgPct - a.chgPct).slice(0, 5);
    const lose = [...arr].sort((a, b) => a.chgPct - b.chgPct).slice(0, 5);
    return { gain, lose };
  }, [market]);

  const spy = (market && market["SPY"]) || Object.values(market || {})[0];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="ta-card">
        <div className="ta-cardHead">
          <div>
            <div className="ta-cardTitle">Executive Overview</div>
            <div className="ta-cardValue">
              System Status: <span className="ta-good">LIVE</span>
            </div>
            <div className="ta-muted" style={{ marginTop: 6 }}>
              Live-look markets • AI pipelines • agents • education center
            </div>
          </div>
          <div className="ta-row">
            <Btn variant="good">Start Paper Trading</Btn>
            <Btn variant="primary">Open Command Center</Btn>
            <Btn>Export Report</Btn>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 12,
        }}
      >
        <Card title="PnL Today" right={<Badge>{system?.mode || "DEMO"}</Badge>}>
          <div className="ta-cardValue">{system?.pnlToday || "$ +0.00"}</div>
          <div className="ta-muted">
            Positions: {system?.positions ?? 0} • Orders: {system?.orders ?? 0}
          </div>
        </Card>

        <Card title="Risk" right={<Badge>VAR</Badge>}>
          <div className="ta-cardValue">{system?.var || "$ 0"}</div>
          <div className="ta-muted">
            Exposure: {system?.exposure || "$ 0"} • Leverage:{" "}
            {system?.leverage || "0x"}
          </div>
        </Card>

        <Card title="AI Agents" right={<Badge>RUNNING</Badge>}>
          <div className="ta-cardValue">{system?.agentsRunning ?? 0}</div>
          <div className="ta-muted">
            Alpha: {system?.alpha || "0"} • Drift: {system?.drift || "N/A"}
          </div>
        </Card>

        <Card title="Data Health" right={<Badge>OK</Badge>}>
          <div className="ta-cardValue">{system?.dataHealth || "—"}</div>
          <div className="ta-muted">
            Feeds: {system?.feeds ?? 0} • Lag: {system?.lag || "—"}
          </div>
        </Card>
      </div>

      {/* WOW Row: Heatmap + Options Flow */}
      <div className="ta-page2" style={{ marginTop: 2 }}>
        <div>
          <Card title="Sector Heatmap" right={<Badge>Live</Badge>}>
            <Heatmap market={market} />
          </Card>
        </div>

        <div>
          <Card title="Options Flow Tape" right={<Badge>Stream</Badge>}>
            <OptionsFlowTape />
          </Card>
        </div>
      </div>

      {/* Chart + Movers */}
      <div className="ta-page2">
        <div>
          <Card
            title={`Market Pulse — ${spy?.symbol || "—"} (live-look)`}
            right={<Badge>1m</Badge>}
          >
            {spy?.series ? (
              <LineChart series={spy.series} />
            ) : (
              <div className="ta-muted">No market data.</div>
            )}
          </Card>
        </div>

        <div>
          <Card title="Top Movers" right={<Badge>Live</Badge>}>
            <div className="ta-row" style={{ gap: 14 }}>
              <div style={{ flex: 1 }}>
                <div className="ta-cardTitle">Gainers</div>
                <MiniList rows={top.gain} />
              </div>
              <div style={{ flex: 1 }}>
                <div className="ta-cardTitle">Losers</div>
                <MiniList rows={top.lose} />
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Watchlist + News */}
      <div className="ta-page2">
        <div>
          <Card title="Watchlist Snapshot" right={<Badge>Auto-refresh</Badge>}>
            <Table
              columns={[
                { key: "symbol", label: "Symbol" },
                { key: "price", label: "Price", render: (r) => fmt(r.price) },
                {
                  key: "chgPct",
                  label: "Chg%",
                  render: (r) => (
                    <span className={r.chgPct >= 0 ? "ta-good" : "ta-bad"}>
                      {(r.chgPct >= 0 ? "+" : "") + r.chgPct.toFixed(2)}%
                    </span>
                  ),
                },
                {
                  key: "spark",
                  label: "Trend",
                  render: (r) => <Sparkline series={r.series.slice(-40)} />,
                },
              ]}
              rows={Object.values(market || {}).slice(0, 10)}
              rowKey={(r) => r.symbol}
            />
          </Card>
        </div>

        <div>
          <Card title="News + AI Sentiment" right={<Badge>Streaming</Badge>}>
            <Table
              columns={[
                {
                  key: "ts",
                  label: "Time",
                  render: (r) => new Date(r.ts).toLocaleTimeString(),
                },
                { key: "symbol", label: "Symbol" },
                { key: "title", label: "Headline" },
                {
                  key: "sentiment",
                  label: "Sentiment",
                  render: (r) => {
                    const cls =
                      r.sentiment === "Bullish"
                        ? "ta-good"
                        : r.sentiment === "Bearish"
                        ? "ta-bad"
                        : "ta-muted";
                    return <span className={cls}>{r.sentiment}</span>;
                  },
                },
              ]}
              rows={(news || []).slice(0, 10)}
              rowKey={(r) => r.id}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}

function MiniList({ rows }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        marginTop: 10,
      }}
    >
      {rows.map((r) => (
        <div
          key={r.symbol}
          style={{ display: "flex", justifyContent: "space-between", gap: 12 }}
        >
          <span style={{ fontFamily: "var(--mono)" }}>{r.symbol}</span>
          <span
            className={r.chgPct >= 0 ? "ta-good" : "ta-bad"}
            style={{ fontFamily: "var(--mono)" }}
          >
            {(r.chgPct >= 0 ? "+" : "") + r.chgPct.toFixed(2)}%
          </span>
        </div>
      ))}
    </div>
  );
}

function fmt(v) {
  if (v > 1000) return v.toFixed(2);
  if (v > 10) return v.toFixed(2);
  return v.toFixed(4);
}
