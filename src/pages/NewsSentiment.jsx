// src/pages/NewsSentiment.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Card, Badge, Btn } from "../ui.jsx";
import Table from "../components/Table.jsx";
import LineChart from "../components/LineChart.jsx";
import Sparkline from "../components/Sparkline.jsx";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function fmtPct(v) {
  const s = v >= 0 ? "+" : "";
  return `${s}${v.toFixed(2)}%`;
}

function fmtNum(v, dp = 2) {
  return Number.isFinite(v) ? v.toFixed(dp) : "—";
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function pickTone(score) {
  if (score >= 0.35) return { label: "Bullish", cls: "ta-good" };
  if (score <= -0.35) return { label: "Bearish", cls: "ta-bad" };
  return { label: "Neutral", cls: "ta-muted" };
}

function timeAgo(mins) {
  if (mins < 1) return "Now";
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

function makeHash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function normalize01(v) {
  // map [-1,1] to [0,1]
  return clamp((v + 1) / 2, 0, 1);
}

function labelImpact(v) {
  const a = Math.abs(v);
  if (a > 0.75) return "High";
  if (a > 0.45) return "Med";
  return "Low";
}

export default function NewsSentiment({ market, news, system }) {
  const [tab, setTab] = useState("Stream");
  const [scope, setScope] = useState("All");
  const [symbol, setSymbol] = useState("AAPL");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const [toast, setToast] = useState(null);
  const act = (m) => {
    setToast(m);
    setTimeout(() => setToast(null), 1800);
  };

  const symList = useMemo(() => {
    const arr = Object.values(market || {}).map((m) => m.symbol);
    return Array.from(new Set(arr)).slice(0, 40);
  }, [market]);

  // Build a unified feed (use provided "news" if available; otherwise generate demo feed)
  const feed = useMemo(() => {
    const base =
      Array.isArray(news) && news.length
        ? news.map(mapProvidedNews)
        : genDemoNews(market);
    // apply scope filters
    const filtered =
      scope === "All"
        ? base
        : scope === "Macro"
        ? base.filter((x) => x.kind === "MACRO")
        : scope === "Crypto"
        ? base.filter((x) => x.kind === "CRYPTO")
        : scope === "Earnings"
        ? base.filter((x) => x.kind === "EARNINGS")
        : scope === "Analyst"
        ? base.filter((x) => x.kind === "ANALYST")
        : base;

    // apply symbol focus
    const symFiltered =
      symbol === "All"
        ? filtered
        : filtered.filter(
            (x) => x.symbols.includes(symbol) || x.primary === symbol
          );

    // apply search query
    const q = query.trim().toLowerCase();
    const qFiltered = !q
      ? symFiltered
      : symFiltered.filter((x) =>
          (x.title + " " + x.summary + " " + x.source).toLowerCase().includes(q)
        );

    // most recent first
    return qFiltered.sort((a, b) => b.ts - a.ts).slice(0, 120);
  }, [news, market, scope, symbol, query]);

  useEffect(() => {
    if (!selectedId && feed.length) setSelectedId(feed[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feed.length]);

  const selected = useMemo(
    () => feed.find((x) => x.id === selectedId),
    [feed, selectedId]
  );

  // Live-look sentiment drift: nudge the latest items slightly
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setPulse((p) => p + 1), 1400);
    return () => clearInterval(t);
  }, []);
  const liveFeed = useMemo(() => {
    if (!feed.length) return feed;
    return feed.map((x, i) => {
      if (i > 18) return x;
      const n = (Math.random() - 0.5) * 0.08;
      const s = clamp(x.sentiment + n, -1, 1);
      const imp = clamp(x.impact + (Math.random() - 0.5) * 0.08, 0, 1);
      return { ...x, sentiment: s, impact: imp };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feed, pulse]);

  const kpis = useMemo(() => {
    const last60 = liveFeed.filter((x) => (Date.now() - x.ts) / 60000 <= 60);
    const avg = last60.length
      ? last60.reduce((a, b) => a + b.sentiment, 0) / last60.length
      : 0;
    const bull = last60.filter((x) => x.sentiment >= 0.35).length;
    const bear = last60.filter((x) => x.sentiment <= -0.35).length;
    const high = last60.filter((x) => x.impact >= 0.75).length;
    return {
      items60: last60.length,
      avg,
      bull,
      bear,
      high,
    };
  }, [liveFeed]);

  const trendSeries = useMemo(() => {
    // 120 pts "sentiment index" line
    let y = kpis.avg;
    const arr = [];
    for (let i = 0; i < 120; i++) {
      y = clamp(y + (Math.random() - 0.49) * 0.06, -1, 1);
      arr.push(y);
    }
    return arr;
  }, [kpis.avg]);

  const symbolHeat = useMemo(() => {
    const map = new Map();
    liveFeed.slice(0, 80).forEach((x) => {
      x.symbols.forEach((s) => {
        const cur = map.get(s) || { sym: s, n: 0, score: 0, imp: 0 };
        cur.n += 1;
        cur.score += x.sentiment;
        cur.imp += x.impact;
        map.set(s, cur);
      });
    });
    const rows = Array.from(map.values()).map((r) => {
      const score = r.n ? r.score / r.n : 0;
      const imp = r.n ? r.imp / r.n : 0;
      return {
        sym: r.sym,
        mentions: r.n,
        score,
        impact: imp,
        tone: pickTone(score).label,
      };
    });
    return rows.sort((a, b) => b.mentions - a.mentions).slice(0, 14);
  }, [liveFeed]);

  const narrative = useMemo(() => {
    const top = symbolHeat.slice(0, 5);
    if (!top.length) return "No feed yet.";
    const pos = top.filter((x) => x.score > 0.2).map((x) => x.sym);
    const neg = top.filter((x) => x.score < -0.2).map((x) => x.sym);
    const risk = symbolHeat
      .filter((x) => x.impact > 0.7)
      .slice(0, 3)
      .map((x) => x.sym);

    const bits = [];
    bits.push(
      `Pulse: ${
        pos.length
          ? "bullish tilt in " + pos.join(", ")
          : "mixed tone across leaders"
      }.`
    );
    if (neg.length) bits.push(`Bear pressure: ${neg.join(", ")}.`);
    if (risk.length) bits.push(`High-impact names: ${risk.join(", ")}.`);
    bits.push(`Average sentiment (last hour): ${kpis.avg.toFixed(2)}.`);
    return bits.join(" ");
  }, [symbolHeat, kpis.avg]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card
        title="News + Sentiment Intelligence"
        right={<Badge>{system?.mode || "DEMO"}</Badge>}
      >
        <div
          className="ta-row"
          style={{ alignItems: "center", flexWrap: "wrap" }}
        >
          <Btn
            variant={tab === "Stream" ? "primary" : undefined}
            onClick={() => setTab("Stream")}
          >
            Stream
          </Btn>
          <Btn
            variant={tab === "Signals" ? "primary" : undefined}
            onClick={() => setTab("Signals")}
          >
            Signals
          </Btn>
          <Btn
            variant={tab === "Narrative" ? "primary" : undefined}
            onClick={() => setTab("Narrative")}
          >
            Narrative
          </Btn>
          <Btn
            variant={tab === "Backtest" ? "primary" : undefined}
            onClick={() => setTab("Backtest")}
          >
            Backtest
          </Btn>

          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Scope:
          </span>
          <Btn
            variant={scope === "All" ? "primary" : undefined}
            onClick={() => setScope("All")}
          >
            All
          </Btn>
          <Btn
            variant={scope === "Macro" ? "primary" : undefined}
            onClick={() => setScope("Macro")}
          >
            Macro
          </Btn>
          <Btn
            variant={scope === "Earnings" ? "primary" : undefined}
            onClick={() => setScope("Earnings")}
          >
            Earnings
          </Btn>
          <Btn
            variant={scope === "Analyst" ? "primary" : undefined}
            onClick={() => setScope("Analyst")}
          >
            Analyst
          </Btn>
          <Btn
            variant={scope === "Crypto" ? "primary" : undefined}
            onClick={() => setScope("Crypto")}
          >
            Crypto
          </Btn>

          <Btn onClick={() => act("Synced news providers (demo)")}>Sync</Btn>
          <Btn
            variant="primary"
            onClick={() => act("Published signal pack (demo)")}
          >
            Publish Signals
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
        <Card title="Items (60m)" right={<Badge>Feed</Badge>}>
          <div className="ta-cardValue">{kpis.items60}</div>
          <div className="ta-muted">Live stream density</div>
        </Card>
        <Card title="Avg Sentiment" right={<Badge>Index</Badge>}>
          <div
            className={"ta-cardValue " + (kpis.avg >= 0 ? "ta-good" : "ta-bad")}
          >
            {kpis.avg.toFixed(2)}
          </div>
          <div className="ta-muted">-1 bearish • +1 bullish</div>
        </Card>
        <Card title="Bullish" right={<Badge>Pulse</Badge>}>
          <div className="ta-cardValue">{kpis.bull}</div>
          <div className="ta-muted">Sent ≥ 0.35</div>
        </Card>
        <Card title="Bearish" right={<Badge>Pulse</Badge>}>
          <div className="ta-cardValue">{kpis.bear}</div>
          <div className="ta-muted">Sent ≤ -0.35</div>
        </Card>
        <Card title="High Impact" right={<Badge>Risk</Badge>}>
          <div className="ta-cardValue">{kpis.high}</div>
          <div className="ta-muted">Impact ≥ 0.75</div>
        </Card>
      </div>

      {/* BIG FEED | MED ANALYTICS | SMALL DETAILS */}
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
        {/* Left: Feed (BIGGER) */}
        <div style={{ minWidth: 0 }}>
          <Card
            title="Live News Stream"
            right={<Badge>{liveFeed.length}</Badge>}
            style={{ minHeight: 660 }}
          >
            <div
              className="ta-row"
              style={{ marginBottom: 10, flexWrap: "wrap" }}
            >
              <select
                className="ta-input"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                style={{ width: 180 }}
              >
                <option value="All">All Symbols</option>
                {symList.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <input
                className="ta-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search news / keywords / sources…"
                style={{ flex: 1, minWidth: 0 }}
              />

              <Btn
                onClick={() =>
                  act("Applied AI filter: high-impact only (demo)")
                }
              >
                High Impact
              </Btn>
              <Btn onClick={() => act("Muted low-quality sources (demo)")}>
                Source Guard
              </Btn>
            </div>

            <div style={{ maxHeight: 560, overflow: "auto", minWidth: 0 }}>
              <Table
                columns={[
                  {
                    key: "t",
                    label: "Time",
                    render: (r) => (
                      <span style={{ fontFamily: "var(--mono)" }}>
                        {timeAgo(Math.floor((Date.now() - r.ts) / 60000))}
                      </span>
                    ),
                  },
                  {
                    key: "headline",
                    label: "Headline",
                    render: (r) => (
                      <button
                        className={
                          "ta-btn " +
                          (r.id === selectedId ? "ta-btnPrimary" : "")
                        }
                        style={{
                          padding: "7px 10px",
                          textAlign: "left",
                          width: "100%",
                        }}
                        onClick={() => setSelectedId(r.id)}
                      >
                        <div style={{ fontWeight: 700 }}>{r.title}</div>
                        <div
                          className="ta-muted"
                          style={{ fontSize: 12, marginTop: 2 }}
                        >
                          {r.source} • {r.kind} •{" "}
                          {r.symbols.slice(0, 3).join(", ")}
                        </div>
                      </button>
                    ),
                  },
                  {
                    key: "sent",
                    label: "Sent",
                    render: (r) => {
                      const t = pickTone(r.sentiment);
                      return (
                        <span
                          className={t.cls}
                          style={{ fontFamily: "var(--mono)" }}
                        >
                          {r.sentiment.toFixed(2)} ({t.label})
                        </span>
                      );
                    },
                  },
                  {
                    key: "imp",
                    label: "Impact",
                    render: (r) => (
                      <span style={{ fontFamily: "var(--mono)" }}>
                        {(normalize01(r.impact) * 100).toFixed(0)}% (
                        {labelImpact(r.impact)})
                      </span>
                    ),
                  },
                  {
                    key: "micro",
                    label: "Micro",
                    render: (r) => <Sparkline series={r.micro} />,
                  },
                ]}
                rows={liveFeed}
                rowKey={(r) => r.id}
              />
            </div>
          </Card>
        </div>

        {/* Middle: Analytics (MED) */}
        <div style={{ minWidth: 0 }}>
          {tab === "Stream" && (
            <Card
              title="Sentiment Trend (live-look)"
              right={<Badge>Index</Badge>}
              style={{ minHeight: 660 }}
            >
              <Card title="Sentiment Index" right={<Badge>120</Badge>}>
                <LineChart series={trendSeries} height={230} />
              </Card>

              <Card
                title="Symbol Heat (mentions + tone)"
                right={<Badge>Top</Badge>}
                style={{ marginTop: 12 }}
              >
                <Table
                  columns={[
                    {
                      key: "sym",
                      label: "Sym",
                      render: (r) => (
                        <span style={{ fontFamily: "var(--mono)" }}>
                          {r.sym}
                        </span>
                      ),
                    },
                    {
                      key: "mentions",
                      label: "Mentions",
                      render: (r) => (
                        <span style={{ fontFamily: "var(--mono)" }}>
                          {r.mentions}
                        </span>
                      ),
                    },
                    {
                      key: "score",
                      label: "Score",
                      render: (r) => {
                        const t = pickTone(r.score);
                        return (
                          <span
                            className={t.cls}
                            style={{ fontFamily: "var(--mono)" }}
                          >
                            {r.score.toFixed(2)}
                          </span>
                        );
                      },
                    },
                    {
                      key: "impact",
                      label: "Impact",
                      render: (r) => (
                        <span style={{ fontFamily: "var(--mono)" }}>
                          {(normalize01(r.impact) * 100).toFixed(0)}%
                        </span>
                      ),
                    },
                  ]}
                  rows={symbolHeat}
                  rowKey={(r) => r.sym}
                />
              </Card>

              <Card
                title="Actions"
                right={<Badge>Ops</Badge>}
                style={{ marginTop: 12 }}
              >
                <div className="ta-row" style={{ flexWrap: "wrap" }}>
                  <Btn
                    variant="primary"
                    onClick={() => act("Created alert rule (demo)")}
                  >
                    Create Alert
                  </Btn>
                  <Btn
                    onClick={() =>
                      act("Generated watchlist from sentiment (demo)")
                    }
                  >
                    Build Watchlist
                  </Btn>
                  <Btn
                    onClick={() => act("Published signal to dashboard (demo)")}
                  >
                    Push Signal
                  </Btn>
                  <Btn
                    variant="bad"
                    onClick={() => act("Muted noisy topic (demo)")}
                  >
                    Mute Topic
                  </Btn>
                </div>
                <div
                  className="ta-muted"
                  style={{ marginTop: 10, lineHeight: 1.8 }}
                >
                  Map news → sentiment → signals → execution. Everything here is
                  buyer-ready wiring for real providers.
                </div>
              </Card>
            </Card>
          )}

          {tab === "Signals" && (
            <Card
              title="Signal Builder"
              right={<Badge>AI</Badge>}
              style={{ minHeight: 660 }}
            >
              <div className="ta-muted" style={{ lineHeight: 1.9 }}>
                Build signals from sentiment + impact + entity detection.
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginTop: 12,
                }}
              >
                <SignalCard
                  title="Breakout Sentiment"
                  rule="3+ bullish headlines in 30m + rising impact"
                  conf={78}
                  onRun={() => act("Ran Breakout Sentiment scan (demo)")}
                />
                <SignalCard
                  title="Capitulation Risk"
                  rule="bearish spike + high impact + macro correlation"
                  conf={71}
                  onRun={() => act("Ran Capitulation Risk scan (demo)")}
                />
                <SignalCard
                  title="Analyst Upgrade Burst"
                  rule="2+ upgrades + neutral→bull shift"
                  conf={74}
                  onRun={() => act("Ran Analyst Upgrade scan (demo)")}
                />
                <SignalCard
                  title="Earnings Shock"
                  rule="earnings headline + impact ≥ 0.75"
                  conf={81}
                  onRun={() => act("Ran Earnings Shock scan (demo)")}
                />
              </div>
            </Card>
          )}

          {tab === "Narrative" && (
            <Card
              title="AI Market Narrative"
              right={<Badge>Summary</Badge>}
              style={{ minHeight: 660 }}
            >
              <div className="ta-muted" style={{ lineHeight: 1.9 }}>
                {narrative}
              </div>

              <Card
                title="Narrative Controls"
                right={<Badge>AI</Badge>}
                style={{ marginTop: 12 }}
              >
                <div className="ta-row" style={{ flexWrap: "wrap" }}>
                  <Btn
                    variant="primary"
                    onClick={() => act("Generated 1-page brief (demo)")}
                  >
                    1-Page Brief
                  </Btn>
                  <Btn onClick={() => act("Generated intraday outlook (demo)")}>
                    Intraday Outlook
                  </Btn>
                  <Btn onClick={() => act("Generated risk memo (demo)")}>
                    Risk Memo
                  </Btn>
                  <Btn
                    onClick={() => act("Generated sector rotation view (demo)")}
                  >
                    Sector Rotation
                  </Btn>
                  <Btn
                    variant="bad"
                    onClick={() =>
                      act("Flagged suspicious narrative pattern (demo)")
                    }
                  >
                    Anomaly Flag
                  </Btn>
                </div>
              </Card>

              <Card
                title="Explainability (XAI)"
                right={<Badge>Why</Badge>}
                style={{ marginTop: 12 }}
              >
                <XaiPanel rows={symbolHeat} />
              </Card>
            </Card>
          )}

          {tab === "Backtest" && (
            <Card
              title="News→Signal Backtest (demo)"
              right={<Badge>Sim</Badge>}
              style={{ minHeight: 660 }}
            >
              <div className="ta-row" style={{ flexWrap: "wrap" }}>
                <Btn
                  variant="primary"
                  onClick={() => act("Ran backtest (demo)")}
                >
                  Run Backtest
                </Btn>
                <Btn onClick={() => act("Saved config (demo)")}>
                  Save Config
                </Btn>
                <Btn onClick={() => act("Exported report (demo)")}>Export</Btn>
              </div>

              <Card
                title="Results (demo)"
                right={<Badge>90D</Badge>}
                style={{ marginTop: 12 }}
              >
                <LineChart series={mkBacktestCurve()} height={260} />
              </Card>

              <div
                className="ta-muted"
                style={{ marginTop: 12, lineHeight: 1.9 }}
              >
                This is a buyer-ready placeholder: wire a real news provider +
                sentiment model + execution simulator.
              </div>
            </Card>
          )}
        </div>

        {/* Right: Details (SMALL) */}
        <div style={{ minWidth: 0 }}>
          <Card
            title="Item Details"
            right={<Badge>{selected?.primary || "—"}</Badge>}
            style={{ minHeight: 660 }}
          >
            {!selected ? (
              <div className="ta-muted">Select a headline.</div>
            ) : (
              <>
                <div
                  style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.25 }}
                >
                  {selected.title}
                </div>
                <div className="ta-muted" style={{ marginTop: 6 }}>
                  {selected.source} • {selected.kind} •{" "}
                  {new Date(selected.ts).toLocaleString()}
                </div>

                <div
                  className="ta-row"
                  style={{ marginTop: 10, flexWrap: "wrap" }}
                >
                  <Badge>{selected.kind}</Badge>
                  {selected.symbols.slice(0, 6).map((s) => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>

                <div
                  className="ta-muted"
                  style={{ marginTop: 12, lineHeight: 1.9 }}
                >
                  {selected.summary}
                </div>

                <Card
                  title="Sentiment"
                  right={<Badge>AI</Badge>}
                  style={{ marginTop: 12 }}
                >
                  <SentBars s={selected.sentiment} impact={selected.impact} />
                </Card>

                <Card
                  title="Actions"
                  right={<Badge>Ops</Badge>}
                  style={{ marginTop: 12 }}
                >
                  <div className="ta-row" style={{ flexWrap: "wrap" }}>
                    <Btn
                      variant="primary"
                      onClick={() =>
                        act(`Added ${selected.primary} to watchlist (demo)`)
                      }
                    >
                      Watch
                    </Btn>
                    <Btn onClick={() => act("Created price+news alert (demo)")}>
                      Alert
                    </Btn>
                    <Btn onClick={() => act("Generated trade idea (demo)")}>
                      Trade Idea
                    </Btn>
                    <Btn
                      variant="bad"
                      onClick={() => act("Muted this topic (demo)")}
                    >
                      Mute
                    </Btn>
                  </div>
                </Card>

                <Card
                  title="Related Micro-trend"
                  right={<Badge>Live-look</Badge>}
                  style={{ marginTop: 12 }}
                >
                  <LineChart series={selected.micro} height={210} />
                </Card>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------- Small Components ---------- */

function SignalCard({ title, rule, conf, onRun }) {
  return (
    <div className="ta-card" style={{ padding: 12 }}>
      <div style={{ fontWeight: 800 }}>{title}</div>
      <div className="ta-muted" style={{ marginTop: 6, lineHeight: 1.8 }}>
        {rule}
      </div>
      <div className="ta-row" style={{ marginTop: 10, alignItems: "center" }}>
        <span className="ta-muted">Conf:</span>
        <span style={{ fontFamily: "var(--mono)" }}>{conf}%</span>
        <span style={{ marginLeft: "auto" }}>
          <Btn variant="primary" onClick={onRun}>
            Run
          </Btn>
        </span>
      </div>
    </div>
  );
}

function SentBars({ s, impact }) {
  const tone = pickTone(s);
  const sentPct = Math.round(normalize01(s) * 100);
  const impPct = Math.round(normalize01(impact) * 100);
  return (
    <div>
      <div className="ta-muted" style={{ lineHeight: 1.9 }}>
        Score:{" "}
        <b className={tone.cls} style={{ fontFamily: "var(--mono)" }}>
          {s.toFixed(2)} ({tone.label})
        </b>
        <br />
        Impact:{" "}
        <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
          {impPct}%
        </b>
      </div>

      <div
        style={{
          marginTop: 10,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <Bar label="Sentiment" value={sentPct} />
        <Bar label="Impact" value={impPct} />
      </div>
    </div>
  );
}

function Bar({ label, value }) {
  const v = clamp(value, 0, 100);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div className="ta-muted" style={{ width: 86 }}>
        {label}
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
            width: `${v}%`,
            height: "100%",
            background: "rgba(154,208,255,.22)",
          }}
        />
      </div>
      <div style={{ width: 44, textAlign: "right", fontFamily: "var(--mono)" }}>
        {v}%
      </div>
    </div>
  );
}

function XaiPanel({ rows }) {
  return (
    <div className="ta-muted" style={{ lineHeight: 1.9 }}>
      {rows.slice(0, 6).map((r) => {
        const t = pickTone(r.score);
        return (
          <div key={r.sym} style={{ marginBottom: 8 }}>
            •{" "}
            <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
              {r.sym}
            </b>
            : tone{" "}
            <b className={t.cls} style={{ fontFamily: "var(--mono)" }}>
              {t.label}
            </b>
            , mentions{" "}
            <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
              {r.mentions}
            </b>
            , impact{" "}
            <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
              {(normalize01(r.impact) * 100).toFixed(0)}%
            </b>
          </div>
        );
      })}
      <div style={{ marginTop: 10 }}>
        XAI notes: sentiment = model score (-1..+1), impact =
        volatility-weighted relevance (0..1). Demo values.
      </div>
    </div>
  );
}

/* ---------- News Mapping / Demo Feed ---------- */

function mapProvidedNews(n) {
  // Accept flexible shapes from caller:
  // title/headline, summary/description, source, ts/time/date, symbols
  const title = n.title || n.headline || "Untitled";
  const summary = n.summary || n.description || "—";
  const source = n.source || n.publisher || "Wire";
  const ts = n.ts
    ? Number(n.ts)
    : n.time
    ? new Date(n.time).getTime()
    : n.date
    ? new Date(n.date).getTime()
    : Date.now();
  const symbols = Array.isArray(n.symbols)
    ? n.symbols
    : Array.isArray(n.tickers)
    ? n.tickers
    : [];
  const kind = n.kind || n.category || guessKind(title);
  const sentiment =
    typeof n.sentiment === "number"
      ? clamp(n.sentiment, -1, 1)
      : guessSent(title);
  const impact =
    typeof n.impact === "number"
      ? clamp(n.impact, 0, 1)
      : clamp(Math.abs(sentiment) * 0.7 + Math.random() * 0.2, 0, 1);
  const primary =
    symbols[0] || (symbols.includes("BTC-USD") ? "BTC-USD" : "SPY");

  const micro = mkMicro(sentiment);

  return {
    id: n.id || "N-" + uid().slice(0, 10),
    title,
    summary,
    source,
    ts,
    symbols: symbols.length ? symbols : [primary],
    primary,
    kind,
    sentiment,
    impact,
    micro,
  };
}

function genDemoNews(market) {
  const symPool = Object.values(market || {}).map((m) => m.symbol);
  const baseSyms = symPool.length
    ? symPool
    : [
        "AAPL",
        "MSFT",
        "NVDA",
        "AMD",
        "META",
        "TSLA",
        "AMZN",
        "SPY",
        "BTC-USD",
        "ETH-USD",
      ];
  const wires = [
    "BloomWire",
    "StreetPulse",
    "MacroDesk",
    "EarningsHub",
    "AnalystEdge",
    "CryptoTape",
  ];
  const kinds = ["MACRO", "EARNINGS", "ANALYST", "CRYPTO", "COMPANY"];

  const titles = [
    "Fed commentary shifts rate expectations; risk assets react",
    "Large-cap tech sees rotation as yields move",
    "Analyst raises price target amid product cycle optimism",
    "Earnings pre-announcement surprises market; volatility lifts",
    "Crypto momentum returns as flows flip positive",
    "Supply chain update eases margin concerns for key names",
    "Regulatory headline hits sector; dispersion increases",
    "Buyback authorization expands; sentiment turns constructive",
    "Guidance revision drives sharp move; options activity spikes",
    "Macro print comes in hot; equities wobble into the close",
  ];

  const out = [];
  const now = Date.now();
  for (let i = 0; i < 80; i++) {
    const title =
      titles[i % titles.length] + (i % 6 === 0 ? " (Developing)" : "");
    const source = wires[i % wires.length];
    const kind = kinds[i % kinds.length];
    const mins = 3 + Math.floor(Math.random() * 700);
    const ts = now - mins * 60000;

    const primary = baseSyms[i % baseSyms.length];
    const symbols = pickSymbols(primary, baseSyms);

    const sentiment = clamp(
      guessSent(title) + (Math.random() - 0.5) * 0.25,
      -1,
      1
    );
    const impact = clamp(
      Math.abs(sentiment) * (0.55 + Math.random() * 0.35),
      0,
      1
    );
    const summary = mkSummary(title, kind, symbols, sentiment, impact);
    const micro = mkMicro(sentiment);

    out.push({
      id: "N-" + uid().slice(0, 10) + "-" + i,
      title,
      summary,
      source,
      ts,
      symbols,
      primary,
      kind,
      sentiment,
      impact,
      micro,
    });
  }
  return out;
}

function pickSymbols(primary, pool) {
  const n = 2 + Math.floor(Math.random() * 3);
  const out = new Set([primary]);
  while (out.size < n) out.add(pool[Math.floor(Math.random() * pool.length)]);
  return Array.from(out);
}

function mkSummary(title, kind, symbols, s, impact) {
  const tone = pickTone(s).label;
  const imp = labelImpact(impact);
  return `${title}. Category: ${kind}. Symbols: ${symbols
    .slice(0, 5)
    .join(
      ", "
    )}. Model: ${tone} tone with ${imp} impact. Use this to drive watchlists, alerts, and trade ideas (demo).`;
}

function guessKind(title) {
  const t = title.toLowerCase();
  if (
    t.includes("fed") ||
    t.includes("rates") ||
    t.includes("macro") ||
    t.includes("cpi")
  )
    return "MACRO";
  if (
    t.includes("earnings") ||
    t.includes("guidance") ||
    t.includes("pre-announcement")
  )
    return "EARNINGS";
  if (
    t.includes("analyst") ||
    t.includes("price target") ||
    t.includes("upgrade") ||
    t.includes("downgrade")
  )
    return "ANALYST";
  if (t.includes("crypto") || t.includes("bitcoin") || t.includes("eth"))
    return "CRYPTO";
  return "COMPANY";
}

function guessSent(title) {
  const t = title.toLowerCase();
  let s = 0;
  if (
    t.includes("surprise") ||
    t.includes("optimism") ||
    t.includes("buyback") ||
    t.includes("eases") ||
    t.includes("constructive")
  )
    s += 0.45;
  if (
    t.includes("hits") ||
    t.includes("wobble") ||
    t.includes("hot") ||
    t.includes("regulatory") ||
    t.includes("volatility")
  )
    s -= 0.42;
  if (t.includes("spikes")) s -= 0.12;
  return clamp(s + (Math.random() - 0.5) * 0.22, -1, 1);
}

function mkMicro(seed) {
  let y = clamp(seed, -1, 1);
  const arr = [];
  for (let i = 0; i < 80; i++) {
    y = clamp(y + (Math.random() - 0.48) * 0.08, -1, 1);
    // Sparkline supports numbers
    arr.push(y);
  }
  return arr;
}

function mkBacktestCurve() {
  const arr = [];
  let y = 0;
  for (let i = 0; i < 160; i++) {
    y += (Math.random() - 0.46) * 1.8;
    arr.push(y);
  }
  return arr;
}
