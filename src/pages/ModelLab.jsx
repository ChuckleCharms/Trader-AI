import React, { useMemo, useState } from "react";
import { Card, Btn, Badge } from "../ui.jsx";
import Table from "../components/Table.jsx";

export default function ModelLab() {
  const [focus, setFocus] = useState("momentum-01");

  const models = useMemo(
    () => [
      {
        id: "momentum-01",
        kind: "Classifier",
        status: "Staged",
        auc: "0.63",
        drift: "Low",
        updated: "Today",
      },
      {
        id: "regime-02",
        kind: "Regime",
        status: "Prod",
        auc: "0.58",
        drift: "Low",
        updated: "Yesterday",
      },
      {
        id: "sentiment-embed",
        kind: "NLP",
        status: "Prod",
        auc: "0.66",
        drift: "Med",
        updated: "Today",
      },
      {
        id: "vol-forecast",
        kind: "Forecast",
        status: "Staged",
        auc: "0.61",
        drift: "Low",
        updated: "3d",
      },
    ],
    []
  );

  const evals = useMemo(
    () => [
      { k: "AUC", v: "0.63" },
      { k: "Precision", v: "0.57" },
      { k: "Recall", v: "0.52" },
      { k: "Sharpe Lift", v: "+0.18" },
      { k: "Turnover", v: "Moderate" },
      { k: "Latency", v: "22ms" },
    ],
    []
  );

  return (
    <div className="ta-grid">
      <Card
        title="Model Lab"
        right={<Badge>MLOps</Badge>}
        style={{ gridColumn: "span 12" }}
      >
        <div className="ta-row">
          <Btn variant="primary">Train</Btn>
          <Btn>Evaluate</Btn>
          <Btn>Compare</Btn>
          <Btn>Explain (XAI)</Btn>
          <Btn>Promote to Prod</Btn>
          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Feature lineage • bias checks • drift checks • approvals
          </span>
        </div>
      </Card>

      <div style={{ gridColumn: "span 7" }}>
        <Card title="Models" right={<Badge>{models.length}</Badge>}>
          <Table
            columns={[
              {
                key: "id",
                label: "Model",
                render: (r) => (
                  <button
                    className={
                      "ta-btn " + (r.id === focus ? "ta-btnPrimary" : "")
                    }
                    style={{ padding: "7px 10px" }}
                    onClick={() => setFocus(r.id)}
                  >
                    {r.id}
                  </button>
                ),
              },
              { key: "kind", label: "Kind" },
              { key: "status", label: "Status" },
              { key: "auc", label: "Score" },
              { key: "drift", label: "Drift" },
              { key: "updated", label: "Updated" },
            ]}
            rows={models}
            rowKey={(r) => r.id}
          />
        </Card>
      </div>

      <div style={{ gridColumn: "span 5" }}>
        <Card title={`Evaluation — ${focus}`} right={<Badge>XAI</Badge>}>
          <div className="ta-row">
            <Btn variant="primary">Run Eval</Btn>
            <Btn>Open Report</Btn>
            <Btn>Rollback</Btn>
          </div>

          <div style={{ marginTop: 12 }}>
            <Table
              columns={[
                { key: "k", label: "Metric" },
                { key: "v", label: "Value" },
              ]}
              rows={evals}
              rowKey={(r) => r.k}
            />
          </div>

          <div className="ta-muted" style={{ marginTop: 10 }}>
            Add-ons: SHAP/IG explanations, feature importance, regime
            attribution, slippage impact.
          </div>
        </Card>
      </div>
    </div>
  );
}
