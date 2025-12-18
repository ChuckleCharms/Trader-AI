// src/pages/Portfolio.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Card, Badge, Btn } from "../ui.jsx";
import Table from "../components/Table.jsx";
import LineChart from "../components/LineChart.jsx";
import Sparkline from "../components/Sparkline.jsx";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function fmtMoney(v) {
  const sign = v < 0 ? "-" : "";
  return `${sign}$${Math.abs(v).toFixed(2)}`;
}

function fmtPct(v) {
  const s = v >= 0 ? "+" : "";
  return `${s}${v.toFixed(2)}%`;
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function sum(arr, fn) {
  return arr.reduce((acc, x) => acc + fn(x), 0);
}

function pickBadge(v) {
  if (v >= 0) return <Badge>Gain</Badge>;
  return <Badge>Loss</Badge>;
}

export default function Portfolio({ market, system }) {
  const [tab, setTab] = useState("Overview");
  const [account, setAccount] = useState("Main");
  const [view, setView] = useState("Positions");
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  const positions = useMemo(() => makeDemoPositions(market), [market]);

  const totals = useMemo(() => {
    const equity = sum(positions, (p) => p.mktValue);
    const cost = sum(positions, (p) => p.costValue);
    const pnl = equity - cost;
    const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;

    const longExp = sum(
      positions.filter((p) => p.side === "LONG"),
      (p) => p.mktValue
    );
    const shortExp = sum(
      positions.filter((p) => p.side === "SHORT"),
      (p) => Math.abs(p.mktValue)
    );
    const gross = longExp + shortExp;
    const net = longExp - shortExp;

    const var1d = gross * 0.018; // demo
    const dd = Math.min(
      100,
      Math.max(0, (Math.abs(Math.min(0, pnl)) / Math.max(1, cost)) * 100)
    );

    return {
      equity,
      cost,
      pnl,
      pnlPct,
      longExp,
      shortExp,
      gross,
      net,
      var1d,
      drawdown: dd,
    };
  }, [positions]);

  const allocation = useMemo(() => {
    const buckets = [
      {
        k: "MegaCap Tech",
        syms: ["AAPL", "MSFT", "NVDA", "META", "GOOGL", "AMD"],
      },
      { k: "Consumer", syms: ["AMZN", "NFLX", "TSLA"] },
      { k: "Index", syms: ["SPY"] },
      { k: "Crypto", syms: ["BTC-USD", "ETH-USD"] },
      { k: "FX/Commod", syms: ["EURUSD", "USDJPY", "XAUUSD", "OIL"] },
    ];
    const total = Math.max(1, totals.equity);

    return buckets.map((b) => {
      const val = sum(
        positions.filter((p) => b.syms.includes(p.symbol)),
        (p) => p.mktValue
      );
      return { bucket: b.k, value: val, pct: (val / total) * 100 };
    });
  }, [positions, totals.equity]);

  // LineChart expects series values (numbers or {v}/{y}/{value}); our LineChart now supports numbers.
  const pnlCurve = useMemo(() => {
    const arr = [];
    let y = 0;
    for (let i = 0; i < 90; i++) {
      y += (Math.random() - 0.46) * 320;
      arr.push(y);
    }
    return arr;
  }, [account]);

  const expCurve = useMemo(() => {
    const arr = [];
    let y = totals.gross;
    for (let i = 0; i < 60; i++) {
      y += (Math.random() - 0.5) * totals.gross * 0.02;
      arr.push(Math.max(0, y));
    }
    return arr;
  }, [totals.gross]);

  const scenarios = useMemo(() => {
    const shocks = [
      { name: "SPY -2%", shock: -2.0 },
      { name: "SPY -5%", shock: -5.0 },
      { name: "Rates +50bp", shock: -1.2 },
      { name: "Vol Spike", shock: -2.8 },
      { name: "Risk-On", shock: +1.6 },
      { name: "Crypto -8%", shock: -2.2 },
    ];
    return shocks.map((s) => ({
      ...s,
      impact: totals.gross * (s.shock / 100) * 0.22,
    }));
  }, [totals.gross]);

  const filtered = useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return positions;
    return positions.filter((p) =>
      (p.symbol + " " + p.name + " " + p.bucket).toLowerCase().includes(f)
    );
  }, [positions, filter]);

  useEffect(() => {
    if (!selected && positions.length) setSelected(positions[0].symbol);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [positions.length]);

  const selectedPos = useMemo(
    () => positions.find((p) => p.symbol === selected) || positions[0],
    [positions, selected]
  );

  const [toast, setToast] = useState(null);
  function act(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  }

  const risk = useMemo(() => {
    const concentration = Math.max(
      ...positions.map((p) => (p.mktValue / Math.max(1, totals.equity)) * 100)
    );
    const cash = Math.max(0, 100 - allocation.reduce((a, b) => a + b.pct, 0));
    const leverage = totals.equity > 0 ? totals.gross / totals.equity : 0;
    return {
      concentration: clamp(concentration, 0, 100),
      cash: clamp(cash, 0, 100),
      leverage: Math.max(0, leverage),
      beta: 1.12,
      corr: 0.68,
      liquidity: "Good",
      riskMode: system?.mode || "DEMO",
    };
  }, [positions, totals, allocation, system?.mode]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card title="Portfolio Command Center" right={<Badge>Live-look</Badge>}>
        <div className="ta-row" style={{ alignItems: "center" }}>
          <Btn
            variant={tab === "Overview" ? "primary" : undefined}
            onClick={() => setTab("Overview")}
          >
            Overview
          </Btn>
          <Btn
            variant={tab === "Risk" ? "primary" : undefined}
            onClick={() => setTab("Risk")}
          >
            Risk
          </Btn>
          <Btn
            variant={tab === "Allocations" ? "primary" : undefined}
            onClick={() => setTab("Allocations")}
          >
            Allocations
          </Btn>
          <Btn
            variant={tab === "Scenarios" ? "primary" : undefined}
            onClick={() => setTab("Scenarios")}
          >
            Scenarios
          </Btn>
          <Btn
            variant={tab === "Rebalance" ? "primary" : undefined}
            onClick={() => setTab("Rebalance")}
          >
            Rebalance
          </Btn>
          <Btn
            variant={tab === "Reports" ? "primary" : undefined}
            onClick={() => setTab("Reports")}
          >
            Reports
          </Btn>

          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Account:
          </span>
          <Btn
            variant={account === "Main" ? "primary" : undefined}
            onClick={() => setAccount("Main")}
          >
            Main
          </Btn>
          <Btn
            variant={account === "IRA" ? "primary" : undefined}
            onClick={() => setAccount("IRA")}
          >
            IRA
          </Btn>
          <Btn
            variant={account === "Demo" ? "primary" : undefined}
            onClick={() => setAccount("Demo")}
          >
            Demo
          </Btn>

          <Btn onClick={() => act("Exported Portfolio Snapshot (demo)")}>
            Export
          </Btn>
          <Btn
            variant="primary"
            onClick={() => act("Generated Investor Report (demo)")}
          >
            Generate Report
          </Btn>
        </div>
      </Card>

      {toast && (
        <Card title="Action" right={<Badge>OK</Badge>}>
          <div style={{ fontFamily: "var(--mono)" }}>{toast}</div>
        </Card>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 12,
        }}
      >
        <Card title="Equity" right={<Badge>Net</Badge>}>
          <div className="ta-cardValue">{fmtMoney(totals.equity)}</div>
          <div className="ta-muted">Cost: {fmtMoney(totals.cost)}</div>
        </Card>
        <Card title="PnL" right={pickBadge(totals.pnl)}>
          <div
            className={
              "ta-cardValue " + (totals.pnl >= 0 ? "ta-good" : "ta-bad")
            }
          >
            {fmtMoney(totals.pnl)}
          </div>
          <div className="ta-muted">Return: {fmtPct(totals.pnlPct)}</div>
        </Card>
        <Card title="Gross Exposure" right={<Badge>Risk</Badge>}>
          <div className="ta-cardValue">{fmtMoney(totals.gross)}</div>
          <div className="ta-muted">Net: {fmtMoney(totals.net)}</div>
        </Card>
        <Card title="1D VaR (demo)" right={<Badge>VAR</Badge>}>
          <div className="ta-cardValue">{fmtMoney(totals.var1d)}</div>
          <div className="ta-muted">
            Drawdown: {totals.drawdown.toFixed(1)}%
          </div>
        </Card>
        <Card title="Leverage" right={<Badge>Gross/Equity</Badge>}>
          <div className="ta-cardValue">{risk.leverage.toFixed(2)}x</div>
          <div className="ta-muted">Liquidity: {risk.liquidity}</div>
        </Card>
      </div>

      {/* ✅ BIG HOLDINGS | MED CENTER | SMALL DRILLDOWN */}
      <div
        className="ta-page"
        style={{
          display: "grid",
          gridTemplateColumns: "1.65fr 1.05fr 0.75fr",
          gap: 12,
          minWidth: 0,
          alignItems: "start",
        }}
      >
        {/* Left (BIGGER) */}
        <div style={{ minWidth: 0 }}>
          <Card
            title="Holdings"
            right={<Badge>{filtered.length}</Badge>}
            style={{ minHeight: 660 }}
          >
            <div className="ta-row" style={{ marginBottom: 10 }}>
              <input
                className="ta-input"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search symbol / sector / name…"
                style={{ flex: 1, minWidth: 0 }}
              />
              <Btn onClick={() => act("Refreshed data (demo)")}>Refresh</Btn>
            </div>

            <div className="ta-row" style={{ marginBottom: 10 }}>
              <Btn
                variant={view === "Positions" ? "primary" : undefined}
                onClick={() => setView("Positions")}
              >
                Positions
              </Btn>
              <Btn
                variant={view === "Watch" ? "primary" : undefined}
                onClick={() => setView("Watch")}
              >
                Watch
              </Btn>
              <Btn
                variant={view === "Closed" ? "primary" : undefined}
                onClick={() => setView("Closed")}
              >
                Closed
              </Btn>
            </div>

            {/* ✅ scrollable table so it stays clean + tall */}
            <div style={{ maxHeight: 430, overflow: "auto", minWidth: 0 }}>
              <Table
                columns={[
                  {
                    key: "symbol",
                    label: "Symbol",
                    render: (r) => (
                      <button
                        className={
                          "ta-btn " +
                          (r.symbol === selected ? "ta-btnPrimary" : "")
                        }
                        style={{ padding: "7px 10px" }}
                        onClick={() => setSelected(r.symbol)}
                      >
                        {r.symbol}
                      </button>
                    ),
                  },
                  { key: "bucket", label: "Bucket" },
                  {
                    key: "qty",
                    label: "Qty",
                    render: (r) => (
                      <span style={{ fontFamily: "var(--mono)" }}>{r.qty}</span>
                    ),
                  },
                  {
                    key: "pnlPct",
                    label: "PnL%",
                    render: (r) => (
                      <span
                        className={r.pnlPct >= 0 ? "ta-good" : "ta-bad"}
                        style={{ fontFamily: "var(--mono)" }}
                      >
                        {fmtPct(r.pnlPct)}
                      </span>
                    ),
                  },
                  {
                    key: "spark",
                    label: "Trend",
                    render: (r) => <Sparkline series={r.series.slice(-40)} />,
                  },
                ]}
                rows={filtered.slice(0, 24)}
                rowKey={(r) => r.symbol}
              />
            </div>
          </Card>

          <Card
            title="Quick Actions"
            right={<Badge>Ops</Badge>}
            style={{ marginTop: 12 }}
          >
            <div className="ta-row" style={{ flexWrap: "wrap" }}>
              <Btn
                variant="primary"
                onClick={() => act("Opened Order Ticket (demo)")}
              >
                New Order
              </Btn>
              <Btn onClick={() => act("Placed protective stops (demo)")}>
                Add Stops
              </Btn>
              <Btn onClick={() => act("Created hedges (demo)")}>Auto Hedge</Btn>
              <Btn onClick={() => act("Triggered rebalance wizard (demo)")}>
                Rebalance Wizard
              </Btn>
              <Btn onClick={() => act("Generated tax lots view (demo)")}>
                Tax Lots
              </Btn>
              <Btn onClick={() => act("Exported holdings (demo)")}>
                Export Holdings
              </Btn>
            </div>
            <div
              className="ta-muted"
              style={{ marginTop: 10, lineHeight: 1.8 }}
            >
              Buyer-ready portfolio OS: allocations, exposures, hedges,
              rebalancing, scenarios, reporting.
            </div>
          </Card>
        </div>

        {/* Center (SMALLER) */}
        <div style={{ minWidth: 0 }}>
          {tab === "Overview" && (
            <Card title="Portfolio Overview" right={<Badge>{account}</Badge>}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr",
                  gap: 12,
                  minWidth: 0,
                }}
              >
                <Card title="PnL Curve (live-look)" right={<Badge>90D</Badge>}>
                  <div style={{ minWidth: 0 }}>
                    <LineChart series={pnlCurve} height={210} />
                  </div>
                </Card>

                <Card
                  title="Exposure Curve (live-look)"
                  right={<Badge>Gross</Badge>}
                >
                  <div style={{ minWidth: 0 }}>
                    <LineChart series={expCurve} height={200} />
                  </div>
                </Card>

                <Card title="Key Signals" right={<Badge>AI</Badge>}>
                  <div className="ta-muted" style={{ lineHeight: 1.9 }}>
                    • Concentration:{" "}
                    <b style={{ color: "var(--text)" }}>
                      {risk.concentration.toFixed(1)}%
                    </b>
                    <br />• Beta (demo):{" "}
                    <b style={{ color: "var(--text)" }}>{risk.beta}</b>
                    <br />• Corr (demo):{" "}
                    <b style={{ color: "var(--text)" }}>{risk.corr}</b>
                    <br />• Mode:{" "}
                    <b style={{ color: "var(--text)" }}>{risk.riskMode}</b>
                    <br />• Suggested:{" "}
                    <b style={{ color: "var(--text)" }}>
                      Reduce top concentration + add hedge
                    </b>
                  </div>

                  <div className="ta-row" style={{ marginTop: 12 }}>
                    <Btn
                      variant="primary"
                      onClick={() => act("AI generated hedge plan (demo)")}
                    >
                      Hedge Plan
                    </Btn>
                    <Btn
                      onClick={() => act("AI created rebalance targets (demo)")}
                    >
                      Targets
                    </Btn>
                    <Btn onClick={() => act("Generated risk report (demo)")}>
                      Report
                    </Btn>
                  </div>
                </Card>

                <Card title="Top Contributors" right={<Badge>PnL</Badge>}>
                  <TopContrib positions={positions} />
                </Card>
              </div>
            </Card>
          )}

          {tab === "Risk" && (
            <Card title="Risk Center" right={<Badge>Controls</Badge>}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: 12,
                }}
              >
                <RiskMeter
                  label="Concentration"
                  value={risk.concentration}
                  note="Max single position share"
                />
                <RiskMeter
                  label="Cash Buffer"
                  value={risk.cash}
                  note="Capital available (demo)"
                />
                <RiskMeter
                  label="Drawdown"
                  value={totals.drawdown}
                  note="Portfolio drawdown estimate"
                />
                <RiskMeter
                  label="VaR (1D)"
                  value={clamp(
                    (totals.var1d / Math.max(1, totals.equity)) * 100,
                    0,
                    100
                  )}
                  note="Risk as % of equity"
                />
              </div>

              <Card
                title="Risk Actions"
                right={<Badge>Guardrails</Badge>}
                style={{ marginTop: 12 }}
              >
                <div className="ta-row" style={{ flexWrap: "wrap" }}>
                  <Btn
                    variant="primary"
                    onClick={() => act("Set daily loss limit: ON (demo)")}
                  >
                    Daily Loss Limit
                  </Btn>
                  <Btn
                    onClick={() => act("Applied max position cap: 12% (demo)")}
                  >
                    Max Position Cap
                  </Btn>
                  <Btn onClick={() => act("Applied risk parity (demo)")}>
                    Risk Parity
                  </Btn>
                  <Btn
                    variant="bad"
                    onClick={() => act("Risk throttle engaged (demo)")}
                  >
                    Throttle
                  </Btn>
                </div>
              </Card>
            </Card>
          )}

          {tab === "Allocations" && (
            <Card title="Allocations" right={<Badge>Breakdown</Badge>}>
              <Card title="Allocation by Bucket" right={<Badge>Live</Badge>}>
                <AllocationBars rows={allocation} />
              </Card>

              <Card
                title="Bucket Details"
                right={<Badge>Holdings</Badge>}
                style={{ marginTop: 12 }}
              >
                <Table
                  columns={[
                    { key: "bucket", label: "Bucket" },
                    {
                      key: "pct",
                      label: "Alloc%",
                      render: (r) => (
                        <span style={{ fontFamily: "var(--mono)" }}>
                          {r.pct.toFixed(1)}%
                        </span>
                      ),
                    },
                    {
                      key: "value",
                      label: "Value",
                      render: (r) => (
                        <span style={{ fontFamily: "var(--mono)" }}>
                          {fmtMoney(r.value)}
                        </span>
                      ),
                    },
                  ]}
                  rows={allocation}
                  rowKey={(r) => r.bucket}
                />
              </Card>
            </Card>
          )}

          {tab === "Scenarios" && (
            <Card title="Scenario Engine" right={<Badge>Stress</Badge>}>
              <div
                className="ta-row"
                style={{ flexWrap: "wrap", marginBottom: 10 }}
              >
                <Btn
                  variant="primary"
                  onClick={() => act("Ran stress suite (demo)")}
                >
                  Run Suite
                </Btn>
                <Btn onClick={() => act("Saved scenario set (demo)")}>Save</Btn>
                <Btn onClick={() => act("Exported scenario report (demo)")}>
                  Export
                </Btn>
                <Btn
                  variant="bad"
                  onClick={() => act("Triggered portfolio de-risking (demo)")}
                >
                  De-Risk
                </Btn>
              </div>

              <Table
                columns={[
                  { key: "name", label: "Scenario" },
                  {
                    key: "shock",
                    label: "Shock",
                    render: (r) => (
                      <span style={{ fontFamily: "var(--mono)" }}>
                        {fmtPct(r.shock)}
                      </span>
                    ),
                  },
                  {
                    key: "impact",
                    label: "Impact (demo)",
                    render: (r) => (
                      <span
                        className={r.impact >= 0 ? "ta-good" : "ta-bad"}
                        style={{ fontFamily: "var(--mono)" }}
                      >
                        {fmtMoney(r.impact)}
                      </span>
                    ),
                  },
                  {
                    key: "act",
                    label: "Actions",
                    render: () => (
                      <div className="ta-row">
                        <Btn>Details</Btn>
                        <Btn variant="primary">Hedge</Btn>
                      </div>
                    ),
                  },
                ]}
                rows={scenarios}
                rowKey={(r) => r.name}
              />
            </Card>
          )}

          {tab === "Rebalance" && (
            <Card title="Rebalance Wizard" right={<Badge>AI</Badge>}>
              <div
                className="ta-row"
                style={{ marginTop: 6, flexWrap: "wrap" }}
              >
                <Btn
                  variant="primary"
                  onClick={() => act("Computed targets (demo)")}
                >
                  Compute
                </Btn>
                <Btn onClick={() => act("Generated trade list (demo)")}>
                  Trade List
                </Btn>
                <Btn onClick={() => act("Simulated rebalance impact (demo)")}>
                  Simulate
                </Btn>
                <Btn
                  variant="bad"
                  onClick={() => act("Executed rebalance (demo)")}
                >
                  Execute
                </Btn>
              </div>

              <Card
                title="Proposed Trades (demo)"
                right={<Badge>Draft</Badge>}
                style={{ marginTop: 12 }}
              >
                <Table
                  columns={[
                    { key: "sym", label: "Symbol" },
                    { key: "side", label: "Side" },
                    { key: "qty", label: "Qty" },
                    { key: "reason", label: "Reason" },
                    {
                      key: "conf",
                      label: "AI Conf",
                      render: (r) => (
                        <span style={{ fontFamily: "var(--mono)" }}>
                          {r.conf}%
                        </span>
                      ),
                    },
                  ]}
                  rows={makeTrades(positions)}
                  rowKey={(r) => r.id}
                />
              </Card>
            </Card>
          )}

          {tab === "Reports" && (
            <Card title="Reports & Exports" right={<Badge>Investor</Badge>}>
              <div className="ta-row" style={{ flexWrap: "wrap" }}>
                <Btn
                  variant="primary"
                  onClick={() => act("Generated PDF investor report (demo)")}
                >
                  Investor PDF
                </Btn>
                <Btn onClick={() => act("Exported CSV holdings (demo)")}>
                  Holdings CSV
                </Btn>
                <Btn onClick={() => act("Exported Risk Report (demo)")}>
                  Risk Report
                </Btn>
                <Btn onClick={() => act("Exported Tax Lots (demo)")}>
                  Tax Lots
                </Btn>
                <Btn onClick={() => act("Created weekly email summary (demo)")}>
                  Weekly Email
                </Btn>
              </div>
            </Card>
          )}
        </div>

        {/* Right (SMALLER) */}
        <div style={{ minWidth: 0 }}>
          <Card
            title="Position Drilldown"
            right={<Badge>{selectedPos?.symbol || "—"}</Badge>}
            style={{ minHeight: 660 }}
          >
            {!selectedPos ? (
              <div className="ta-muted">Select a holding.</div>
            ) : (
              <>
                <div className="ta-muted" style={{ lineHeight: 1.9 }}>
                  Name:{" "}
                  <b style={{ color: "var(--text)" }}>{selectedPos.name}</b>
                  <br />
                  Bucket:{" "}
                  <b style={{ color: "var(--text)" }}>{selectedPos.bucket}</b>
                  <br />
                  Side:{" "}
                  <b style={{ color: "var(--text)" }}>{selectedPos.side}</b>
                  <br />
                  Qty: <b style={{ color: "var(--text)" }}>{selectedPos.qty}</b>
                  <br />
                  Avg Cost:{" "}
                  <b style={{ color: "var(--text)" }}>
                    {selectedPos.avgCost.toFixed(2)}
                  </b>
                  <br />
                  Price:{" "}
                  <b style={{ color: "var(--text)" }}>
                    {selectedPos.price.toFixed(2)}
                  </b>
                  <br />
                  Mkt Value:{" "}
                  <b style={{ color: "var(--text)" }}>
                    {fmtMoney(selectedPos.mktValue)}
                  </b>
                  <br />
                  PnL:{" "}
                  <b className={selectedPos.pnl >= 0 ? "ta-good" : "ta-bad"}>
                    {fmtMoney(selectedPos.pnl)} ({fmtPct(selectedPos.pnlPct)})
                  </b>
                </div>

                <div
                  className="ta-row"
                  style={{ marginTop: 12, flexWrap: "wrap" }}
                >
                  <Btn
                    variant="primary"
                    onClick={() =>
                      act(
                        `Opened order ticket for ${selectedPos.symbol} (demo)`
                      )
                    }
                  >
                    Trade
                  </Btn>
                  <Btn
                    onClick={() =>
                      act(`Added stop for ${selectedPos.symbol} (demo)`)
                    }
                  >
                    Stop
                  </Btn>
                  <Btn
                    onClick={() =>
                      act(`Added take-profit for ${selectedPos.symbol} (demo)`)
                    }
                  >
                    TP
                  </Btn>
                  <Btn
                    onClick={() => act(`Hedged ${selectedPos.symbol} (demo)`)}
                  >
                    Hedge
                  </Btn>
                  <Btn
                    variant="bad"
                    onClick={() => act(`Closed ${selectedPos.symbol} (demo)`)}
                  >
                    Close
                  </Btn>
                </div>

                <Card
                  title="Position Trend (live-look)"
                  right={<Badge>100</Badge>}
                  style={{ marginTop: 12 }}
                >
                  <div style={{ minWidth: 0 }}>
                    <LineChart series={selectedPos.series} height={190} />
                  </div>
                </Card>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------- Components ---------- */

function RiskMeter({ label, value, note }) {
  const v = clamp(value, 0, 100);
  return (
    <div className="ta-card" style={{ padding: 12 }}>
      <div className="ta-cardTitle">{label}</div>
      <div
        style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}
      >
        <div
          style={{
            flex: 1,
            height: 12,
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,.08)",
            background: "rgba(0,0,0,.18)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${v}%`,
              height: "100%",
              background: "rgba(154,208,255,.22)",
            }}
          />
        </div>
        <div
          style={{ width: 48, textAlign: "right", fontFamily: "var(--mono)" }}
        >
          {v.toFixed(0)}%
        </div>
      </div>
      <div className="ta-muted" style={{ marginTop: 8 }}>
        {note}
      </div>
    </div>
  );
}

function AllocationBars({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.pct));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {rows.map((r) => (
        <div
          key={r.bucket}
          style={{ display: "flex", alignItems: "center", gap: 12 }}
        >
          <div style={{ width: 140 }} className="ta-muted">
            {r.bucket}
          </div>
          <div
            style={{
              flex: 1,
              height: 12,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,.08)",
              background: "rgba(0,0,0,.18)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${(r.pct / max) * 100}%`,
                height: "100%",
                background: "rgba(154,208,255,.22)",
              }}
            />
          </div>
          <div
            style={{ width: 70, textAlign: "right", fontFamily: "var(--mono)" }}
          >
            {r.pct.toFixed(1)}%
          </div>
        </div>
      ))}
    </div>
  );
}

function TopContrib({ positions }) {
  const rows = [...positions].sort((a, b) => b.pnl - a.pnl).slice(0, 5);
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
            className={r.pnl >= 0 ? "ta-good" : "ta-bad"}
            style={{ fontFamily: "var(--mono)" }}
          >
            {fmtMoney(r.pnl)}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---------- Demo Data ---------- */

function makeDemoPositions(market) {
  const base = [
    {
      symbol: "AAPL",
      name: "Apple Inc.",
      bucket: "MegaCap Tech",
      side: "LONG",
      qty: 120,
      avgCost: 78.2,
    },
    {
      symbol: "MSFT",
      name: "Microsoft",
      bucket: "MegaCap Tech",
      side: "LONG",
      qty: 95,
      avgCost: 88.1,
    },
    {
      symbol: "NVDA",
      name: "NVIDIA",
      bucket: "MegaCap Tech",
      side: "LONG",
      qty: 60,
      avgCost: 96.3,
    },
    {
      symbol: "AMD",
      name: "AMD",
      bucket: "MegaCap Tech",
      side: "LONG",
      qty: 140,
      avgCost: 132.1,
    },
    {
      symbol: "META",
      name: "Meta",
      bucket: "MegaCap Tech",
      side: "LONG",
      qty: 55,
      avgCost: 162.4,
    },
    {
      symbol: "TSLA",
      name: "Tesla",
      bucket: "Consumer",
      side: "LONG",
      qty: 80,
      avgCost: 118.7,
    },
    {
      symbol: "AMZN",
      name: "Amazon",
      bucket: "Consumer",
      side: "LONG",
      qty: 70,
      avgCost: 126.2,
    },
    {
      symbol: "SPY",
      name: "S&P 500 ETF",
      bucket: "Index",
      side: "LONG",
      qty: 100,
      avgCost: 165.0,
    },
    {
      symbol: "BTC-USD",
      name: "Bitcoin",
      bucket: "Crypto",
      side: "LONG",
      qty: 0.35,
      avgCost: 39200.0,
    },
    {
      symbol: "ETH-USD",
      name: "Ethereum",
      bucket: "Crypto",
      side: "LONG",
      qty: 2.4,
      avgCost: 2200.0,
    },
    {
      symbol: "XAUUSD",
      name: "Gold Spot",
      bucket: "FX/Commod",
      side: "LONG",
      qty: 2.0,
      avgCost: 2100.0,
    },
    {
      symbol: "OIL",
      name: "Crude Oil",
      bucket: "FX/Commod",
      side: "LONG",
      qty: 50,
      avgCost: 78.2,
    },
  ];

  return base
    .filter((p) => market?.[p.symbol])
    .map((p) => {
      const price = market[p.symbol].price;
      const mktValue = price * p.qty;
      const costValue = p.avgCost * p.qty;
      const pnl = mktValue - costValue;
      const pnlPct = costValue > 0 ? (pnl / costValue) * 100 : 0;
      const series = Array.isArray(market[p.symbol].series)
        ? market[p.symbol].series
        : mkSeries(price);
      return { ...p, price, mktValue, costValue, pnl, pnlPct, series };
    });
}

function mkSeries(last) {
  const arr = [];
  let x = last * (0.94 + Math.random() * 0.08);
  for (let i = 0; i < 100; i++) {
    x += (Math.random() - 0.5) * last * 0.01;
    arr.push(Math.max(0.01, x));
  }
  return arr;
}

function makeTrades(positions) {
  const picks = [...positions]
    .sort((a, b) => b.mktValue - a.mktValue)
    .slice(0, 6);
  return picks.map((p, i) => ({
    id: uid(),
    sym: p.symbol,
    side: i % 2 === 0 ? "SELL" : "BUY",
    qty: Math.max(1, Math.round(p.qty * 0.12)),
    reason: i % 2 === 0 ? "Reduce concentration" : "Target bucket weight",
    conf: 72 + Math.floor(Math.random() * 22),
  }));
}
