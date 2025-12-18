import React, { useMemo, useState } from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import Table from "../components/Table.jsx";

export default function Risk() {
  const [profile, setProfile] = useState("Balanced");

  const limits = useMemo(
    () => [
      { k: "Max daily loss", v: "$ 5,000", state: "Enabled" },
      { k: "Max position size", v: "$ 50,000", state: "Enabled" },
      { k: "Max leverage", v: "2.0x", state: "Enabled" },
      { k: "Max correlation basket", v: "0.65", state: "Enabled" },
      { k: "Max open trades", v: "18", state: "Enabled" },
      { k: "Volatility throttle", v: "ON", state: "Enabled" },
    ],
    []
  );

  const exposures = useMemo(
    () => [
      { bucket: "Tech", exp: "$ 92K", beta: "1.18", notes: "NVDA/MSFT heavy" },
      { bucket: "Index", exp: "$ 55K", beta: "0.97", notes: "SPY core" },
      { bucket: "Crypto", exp: "$ 18K", beta: "1.55", notes: "BTC/ETH" },
      { bucket: "FX", exp: "$ 12K", beta: "0.34", notes: "EURUSD" },
      { bucket: "Commodities", exp: "$ 10K", beta: "0.62", notes: "XAU/OIL" },
    ],
    []
  );

  return (
    <div className="ta-grid">
      <Card
        title="Risk Center"
        right={<Badge>Controls</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row">
          <Btn variant="primary">Apply Risk Profile</Btn>
          <Btn>Stress Test</Btn>
          <Btn>Scenario: Macro Shock</Btn>
          <Btn>Scenario: Vol Spike</Btn>
          <Btn>Export Risk Report</Btn>
          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Profile:
          </span>
          <input
            className="ta-input"
            value={profile}
            onChange={(e) => setProfile(e.target.value)}
          />
        </div>
      </Card>

      <div style={{ gridColumn: "span 5" }}>
        <Card title="Risk Limits" right={<Badge>Policy</Badge>}>
          <Table
            columns={[
              { key: "k", label: "Limit" },
              { key: "v", label: "Value" },
              { key: "state", label: "State" },
              {
                key: "act",
                label: "Action",
                render: () => (
                  <div className="ta-row">
                    <Btn>Edit</Btn>
                    <Btn>Audit</Btn>
                  </div>
                ),
              },
            ]}
            rows={limits}
            rowKey={(r) => r.k}
          />
        </Card>
      </div>

      <div style={{ gridColumn: "span 7" }}>
        <Card title="Exposure Map" right={<Badge>Realtime</Badge>}>
          <Table
            columns={[
              { key: "bucket", label: "Bucket" },
              { key: "exp", label: "Exposure" },
              { key: "beta", label: "Beta" },
              { key: "notes", label: "Notes" },
              {
                key: "act",
                label: "Actions",
                render: () => (
                  <div className="ta-row">
                    <Btn>Hedge</Btn>
                    <Btn>Reduce</Btn>
                    <Btn>Explain</Btn>
                  </div>
                ),
              },
            ]}
            rows={exposures}
            rowKey={(r) => r.bucket}
          />
          <div className="ta-muted" style={{ marginTop: 10 }}>
            Add-ons: circuit breaker, kill switch, broker risk hooks, compliance
            approvals.
          </div>
        </Card>
      </div>
    </div>
  );
}
