import React, { useMemo, useState } from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import LineChart from "../components/LineChart.jsx";
import Table from "../components/Table.jsx";

export default function Backtest({ market }) {
  const [strategy, setStrategy] = useState("Momentum-01");
  const focus = market["SPY"] || Object.values(market)[0];

  const runs = useMemo(
    () => [
      {
        id: "BT-2001",
        strat: "Momentum-01",
        window: "90d",
        sharpe: "1.42",
        dd: "-6.8%",
        win: "54%",
        status: "Complete",
      },
      {
        id: "BT-2002",
        strat: "Flow-Delta-03",
        window: "180d",
        sharpe: "1.18",
        dd: "-8.2%",
        win: "51%",
        status: "Complete",
      },
      {
        id: "BT-2003",
        strat: "AI-Sentiment-02",
        window: "365d",
        sharpe: "0.96",
        dd: "-12.4%",
        win: "49%",
        status: "Review",
      },
      {
        id: "BT-2004",
        strat: "Breakout-ATR",
        window: "120d",
        sharpe: "1.28",
        dd: "-7.3%",
        win: "52%",
        status: "Complete",
      },
    ],
    []
  );

  const metrics = useMemo(
    () => ({
      sharpe: "1.42",
      cagr: "18.6%",
      maxdd: "-6.8%",
      win: "54%",
      pf: "1.31",
      trades: "1,284",
    }),
    []
  );

  return (
    <div className="ta-grid">
      <Card
        title="Backtesting"
        right={<Badge>Research</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row">
          <input
            className="ta-input"
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}
          />
          <Btn variant="primary">Run Backtest</Btn>
          <Btn>Walk-Forward</Btn>
          <Btn>Monte Carlo</Btn>
          <Btn>Export Report</Btn>
          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Data window:{" "}
            <span style={{ fontFamily: "var(--mono)" }}>
              1y • 5m bars • costs on
            </span>
          </span>
        </div>
      </Card>

      <div style={{ gridColumn: "span 8" }}>
        <Card title="Equity Curve (Live-look)" right={<Badge>Sim</Badge>}>
          <LineChart series={focus.series} />
        </Card>
      </div>

      <div style={{ gridColumn: "span 4" }}>
        <Card title="Key Metrics" right={<Badge>{strategy}</Badge>}>
          <div className="ta-row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="ta-cardTitle">Sharpe</div>
              <div className="ta-cardValue">{metrics.sharpe}</div>
            </div>
            <div>
              <div className="ta-cardTitle">CAGR</div>
              <div className="ta-cardValue">{metrics.cagr}</div>
            </div>
          </div>

          <div
            className="ta-row"
            style={{ justifyContent: "space-between", marginTop: 10 }}
          >
            <div>
              <div className="ta-cardTitle">Max DD</div>
              <div className="ta-cardValue">{metrics.maxdd}</div>
            </div>
            <div>
              <div className="ta-cardTitle">Win Rate</div>
              <div className="ta-cardValue">{metrics.win}</div>
            </div>
          </div>

          <div
            className="ta-row"
            style={{ justifyContent: "space-between", marginTop: 10 }}
          >
            <div>
              <div className="ta-cardTitle">Profit Factor</div>
              <div className="ta-cardValue">{metrics.pf}</div>
            </div>
            <div>
              <div className="ta-cardTitle">Trades</div>
              <div className="ta-cardValue">{metrics.trades}</div>
            </div>
          </div>

          <div className="ta-row" style={{ marginTop: 12 }}>
            <Btn variant="primary" style={{ width: "100%" }}>
              Open Trade List
            </Btn>
          </div>
        </Card>
      </div>

      <div style={{ gridColumn: "span 12" }}>
        <Card title="Backtest Runs" right={<Badge>{runs.length}</Badge>}>
          <Table
            columns={[
              { key: "id", label: "Run ID" },
              { key: "strat", label: "Strategy" },
              { key: "window", label: "Window" },
              { key: "sharpe", label: "Sharpe" },
              { key: "dd", label: "Drawdown" },
              { key: "win", label: "Win%" },
              { key: "status", label: "Status" },
              {
                key: "act",
                label: "Actions",
                render: () => (
                  <div className="ta-row">
                    <Btn>View</Btn>
                    <Btn>Compare</Btn>
                    <Btn>Report</Btn>
                  </div>
                ),
              },
            ]}
            rows={runs}
            rowKey={(r) => r.id}
          />
        </Card>
      </div>
    </div>
  );
}
