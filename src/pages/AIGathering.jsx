import React from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import Table from "../components/Table.jsx";

export default function AIGathering({ market, pipelines }) {
  return (
    <div className="ta-grid">
      <Card
        title="AI Gathering Command"
        right={<Badge>Collectors</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row">
          <Btn variant="primary">Start All Collectors</Btn>
          <Btn>Pause Noncritical</Btn>
          <Btn>Replay Historical Window</Btn>
          <Btn>Validate Feeds</Btn>
          <Btn>Generate Features</Btn>
          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Data is the product. This page makes buyers say “real system”.
          </span>
        </div>
      </Card>

      <div style={{ gridColumn: "span 7" }}>
        <Card title="Live Feeds (Demo Wiring)" right={<Badge>OK</Badge>}>
          <Table
            columns={[
              { key: "name", label: "Feed" },
              { key: "type", label: "Type" },
              {
                key: "status",
                label: "Status",
                render: (r) => (
                  <span
                    className={
                      r.status === "Healthy"
                        ? "ta-good"
                        : r.status === "Degraded"
                        ? "ta-bad"
                        : "ta-muted"
                    }
                  >
                    {r.status}
                  </span>
                ),
              },
              { key: "lag", label: "Lag" },
              { key: "notes", label: "Notes" },
            ]}
            rows={[
              {
                name: "Market Ticks",
                type: "price/volume",
                status: "Healthy",
                lag: "120ms",
                notes: "symbols: 16",
              },
              {
                name: "Options Flow",
                type: "sweeps/oi",
                status: "Healthy",
                lag: "1.8s",
                notes: "smart alerts enabled",
              },
              {
                name: "News",
                type: "rss/web",
                status: "Healthy",
                lag: "3.2s",
                notes: "dedupe + cluster",
              },
              {
                name: "Social Sentiment",
                type: "nlp",
                status: "Degraded",
                lag: "12s",
                notes: "rate-limit fallback",
              },
              {
                name: "Macro Calendar",
                type: "events",
                status: "Healthy",
                lag: "0",
                notes: "cached daily",
              },
            ]}
            rowKey={(r) => r.name}
          />
        </Card>
      </div>

      <div style={{ gridColumn: "span 5" }}>
        <Card title="Feature Store" right={<Badge>Versioned</Badge>}>
          <div className="ta-row">
            <Btn variant="primary">Build Features</Btn>
            <Btn>Backfill</Btn>
            <Btn>Register Schema</Btn>
          </div>
          <div className="ta-muted" style={{ marginTop: 12 }}>
            • price_return_1m / 5m / 1h
            <br />
            • realized_vol_30m
            <br />
            • flow_imbalance
            <br />
            • sentiment_score
            <br />• macro_surprise_factor
          </div>
          <div className="ta-row" style={{ marginTop: 12 }}>
            <span className="ta-chip">Lineage</span>
            <span className="ta-chip">Drift Checks</span>
            <span className="ta-chip">Realtime + Batch</span>
          </div>
        </Card>
      </div>

      <div style={{ gridColumn: "span 12" }}>
        <Card
          title="Pipelines (ETL + Training + Deploy)"
          right={<Badge>Orchestrated</Badge>}
        >
          <Table
            columns={[
              { key: "pipeline", label: "Pipeline" },
              { key: "stage", label: "Stage" },
              { key: "sla", label: "SLA" },
              { key: "owner", label: "Owner" },
              {
                key: "actions",
                label: "Actions",
                render: () => (
                  <div className="ta-row">
                    <Btn>Run</Btn>
                    <Btn>Schedule</Btn>
                    <Btn>Logs</Btn>
                  </div>
                ),
              },
            ]}
            rows={pipelines}
            rowKey={(r) => r.pipeline}
          />
        </Card>
      </div>
    </div>
  );
}
