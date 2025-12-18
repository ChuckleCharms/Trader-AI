import React, { useMemo, useState } from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import Table from "../components/Table.jsx";

export default function Agents() {
  const [policy, setPolicy] = useState("Conservative");

  const agents = useMemo(
    () => [
      {
        id: "agent-alpha-A",
        role: "Execution",
        state: "Running",
        scope: "US Equities",
        risk: "Low",
      },
      {
        id: "agent-alpha-B",
        role: "Scanner",
        state: "Running",
        scope: "Multi-Asset",
        risk: "Low",
      },
      {
        id: "agent-news-NLP",
        role: "Sentiment",
        state: "Running",
        scope: "News/Social",
        risk: "Med",
      },
      {
        id: "agent-risk-guard",
        role: "Risk",
        state: "Running",
        scope: "Portfolio",
        risk: "Low",
      },
      {
        id: "agent-research",
        role: "Research",
        state: "Idle",
        scope: "Backtests",
        risk: "Low",
      },
    ],
    []
  );

  return (
    <div className="ta-grid">
      <Card
        title="Agents"
        right={<Badge>Autonomy</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row">
          <Btn variant="primary">Deploy Agent</Btn>
          <Btn>Scale Up</Btn>
          <Btn>Pause Noncritical</Btn>
          <Btn>Kill Switch</Btn>
          <Btn>Audit Decisions</Btn>
          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Policy:
          </span>
          <input
            className="ta-input"
            value={policy}
            onChange={(e) => setPolicy(e.target.value)}
          />
        </div>
      </Card>

      <div style={{ gridColumn: "span 12" }}>
        <Card title="Agent Fleet" right={<Badge>{agents.length}</Badge>}>
          <Table
            columns={[
              { key: "id", label: "Agent" },
              { key: "role", label: "Role" },
              {
                key: "state",
                label: "State",
                render: (r) => (
                  <span
                    className={r.state === "Running" ? "ta-good" : "ta-muted"}
                  >
                    {r.state}
                  </span>
                ),
              },
              { key: "scope", label: "Scope" },
              { key: "risk", label: "Risk" },
              {
                key: "act",
                label: "Actions",
                render: () => (
                  <div className="ta-row">
                    <Btn>Config</Btn>
                    <Btn>Logs</Btn>
                    <Btn variant="bad">Stop</Btn>
                  </div>
                ),
              },
            ]}
            rows={agents}
            rowKey={(r) => r.id}
          />
        </Card>
      </div>

      <div style={{ gridColumn: "span 6" }}>
        <Card title="Permissions & Guardrails" right={<Badge>RBAC</Badge>}>
          <div className="ta-muted" style={{ lineHeight: 1.8 }}>
            • trade_permission: paper_only
            <br />
            • max_order_rate: 12/min
            <br />
            • max_symbol_exposure: $50K
            <br />
            • require_human_approve: ON (prod)
            <br />
            • restricted_assets: OTC, illiquid
            <br />• compliance_log: enforced
          </div>
          <div className="ta-row" style={{ marginTop: 12 }}>
            <Btn variant="primary">Edit Guardrails</Btn>
            <Btn>View Audit</Btn>
          </div>
        </Card>
      </div>

      <div style={{ gridColumn: "span 6" }}>
        <Card title="Agent Tasks" right={<Badge>Queue</Badge>}>
          <div
            className="ta-muted"
            style={{ fontFamily: "var(--mono)", lineHeight: 1.8 }}
          >
            06:12:11Z • agent-alpha-B • scan breakout • OK
            <br />
            06:11:04Z • agent-news-NLP • re-embed cluster • OK
            <br />
            06:10:33Z • agent-risk-guard • enforce throttle • OK
            <br />
            06:09:52Z • agent-alpha-A • route order • SIM
          </div>
          <div className="ta-row" style={{ marginTop: 12 }}>
            <Btn variant="primary">Create Task</Btn>
            <Btn>Replay</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}
