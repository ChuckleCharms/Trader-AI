import React, { useMemo, useState } from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import Table from "../components/Table.jsx";

export default function Monitoring() {
  const [tab, setTab] = useState("System");

  const metrics = useMemo(
    () => [
      { name: "API latency p95", v: "84ms", status: "OK" },
      { name: "Market feed lag", v: "120ms", status: "OK" },
      { name: "Order pipeline", v: "Healthy", status: "OK" },
      { name: "Model drift", v: "Low", status: "OK" },
      { name: "Error rate", v: "0.12%", status: "OK" },
      { name: "CPU / Memory", v: "41% / 63%", status: "OK" },
    ],
    []
  );

  const alerts = useMemo(
    () => [
      {
        id: "AL-901",
        sev: "Low",
        msg: "Social sentiment feed rate-limited, fallback enabled",
        ts: "06:11:22Z",
      },
      {
        id: "AL-902",
        sev: "Med",
        msg: "Volatility spike detected, throttle engaged",
        ts: "06:08:10Z",
      },
      {
        id: "AL-903",
        sev: "Low",
        msg: "Backtest queue reached 80%, scaling recommended",
        ts: "05:59:01Z",
      },
    ],
    []
  );

  return (
    <div className="ta-grid">
      <Card
        title="Monitoring & Observability"
        right={<Badge>Ops</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row">
          <Btn
            variant={tab === "System" ? "primary" : undefined}
            onClick={() => setTab("System")}
          >
            System
          </Btn>
          <Btn
            variant={tab === "Data" ? "primary" : undefined}
            onClick={() => setTab("Data")}
          >
            Data
          </Btn>
          <Btn
            variant={tab === "Models" ? "primary" : undefined}
            onClick={() => setTab("Models")}
          >
            Models
          </Btn>
          <Btn
            variant={tab === "Trading" ? "primary" : undefined}
            onClick={() => setTab("Trading")}
          >
            Trading
          </Btn>
          <Btn>Open Logs</Btn>
          <Btn>Download Diagnostics</Btn>
          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Tab: <span style={{ fontFamily: "var(--mono)" }}>{tab}</span>
          </span>
        </div>
      </Card>

      <div style={{ gridColumn: "span 6" }}>
        <Card title="Health Metrics" right={<Badge>Realtime</Badge>}>
          <Table
            columns={[
              { key: "name", label: "Metric" },
              { key: "v", label: "Value" },
              {
                key: "status",
                label: "Status",
                render: (r) => <span className="ta-good">{r.status}</span>,
              },
              {
                key: "act",
                label: "Actions",
                render: () => (
                  <div className="ta-row">
                    <Btn>Details</Btn>
                    <Btn>Threshold</Btn>
                  </div>
                ),
              },
            ]}
            rows={metrics}
            rowKey={(r) => r.name}
          />
        </Card>
      </div>

      <div style={{ gridColumn: "span 6" }}>
        <Card title="Alerts" right={<Badge>{alerts.length}</Badge>}>
          <Table
            columns={[
              { key: "ts", label: "Time" },
              { key: "id", label: "ID" },
              {
                key: "sev",
                label: "Severity",
                render: (r) => (
                  <span className={r.sev === "Med" ? "ta-bad" : "ta-muted"}>
                    {r.sev}
                  </span>
                ),
              },
              { key: "msg", label: "Message" },
              {
                key: "act",
                label: "Actions",
                render: () => (
                  <div className="ta-row">
                    <Btn>Ack</Btn>
                    <Btn>Open</Btn>
                  </div>
                ),
              },
            ]}
            rows={alerts}
            rowKey={(r) => r.id}
          />
        </Card>
      </div>

      <div style={{ gridColumn: "span 12" }}>
        <Card title="Runbook Quick Actions" right={<Badge>Playbooks</Badge>}>
          <div className="ta-row">
            <Btn variant="primary">Restart Feed Worker</Btn>
            <Btn>Switch Backup Provider</Btn>
            <Btn>Throttle Trading</Btn>
            <Btn variant="bad">Kill Switch</Btn>
            <Btn>Open Incident</Btn>
          </div>
          <div className="ta-muted" style={{ marginTop: 10 }}>
            Buyers love seeing runbooks, kill switches, and real ops tooling
            even in CU form.
          </div>
        </Card>
      </div>
    </div>
  );
}
