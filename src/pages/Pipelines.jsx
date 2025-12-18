import React from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import Table from "../components/Table.jsx";

export default function Pipelines({ pipelines }) {
  return (
    <div className="ta-grid">
      <Card
        title="Pipelines Orchestrator"
        right={<Badge>ETL • Train • Deploy</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row">
          <Btn variant="primary">Run Pipeline</Btn>
          <Btn>Schedule</Btn>
          <Btn>Pause</Btn>
          <Btn>Replay</Btn>
          <Btn>Open Logs</Btn>
          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            SLA monitoring • retries • lineage • artifact registry
          </span>
        </div>
      </Card>

      <div style={{ gridColumn: "span 12" }}>
        <Card title="Pipeline List" right={<Badge>{pipelines.length}</Badge>}>
          <Table
            columns={[
              { key: "pipeline", label: "Pipeline" },
              { key: "stage", label: "Stage" },
              { key: "sla", label: "SLA" },
              { key: "owner", label: "Owner" },
              {
                key: "act",
                label: "Actions",
                render: () => (
                  <div className="ta-row">
                    <Btn>Run</Btn>
                    <Btn>Schedule</Btn>
                    <Btn>Artifacts</Btn>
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

      <div style={{ gridColumn: "span 6" }}>
        <Card title="Artifacts Registry" right={<Badge>Versioned</Badge>}>
          <div className="ta-row">
            <Btn variant="primary">Register</Btn>
            <Btn>Promote</Btn>
            <Btn>Rollback</Btn>
          </div>
          <div className="ta-muted" style={{ marginTop: 12 }}>
            • model: momentum-01@v12
            <br />
            • dataset: features_5m@2025-12-18
            <br />
            • report: backtest_momentum_90d.pdf
            <br />• agent-pack: alpha_A@v7
          </div>
        </Card>
      </div>

      <div style={{ gridColumn: "span 6" }}>
        <Card title="Run History" right={<Badge>Audit</Badge>}>
          <div
            className="ta-muted"
            style={{ fontFamily: "var(--mono)", lineHeight: 1.8 }}
          >
            06:12:01Z • ticks→features • OK • 1.8s
            <br />
            06:10:44Z • news→sentiment • OK • 6.2s
            <br />
            06:00:00Z • train momentum-01 • OK • 2m41s
            <br />
            05:58:10Z • deploy agent-pack A • OK • 48s
          </div>
        </Card>
      </div>
    </div>
  );
}
