// src/App.jsx
import React, { useEffect, useMemo, useState } from "react";
import "./styles.css";
import { Card, Badge } from "./ui.jsx";

import Sidebar from "./components/Sidebar.jsx";
import TopBar from "./components/TopBar.jsx";
import CommandPalette from "./components/CommandPalette.jsx";

import { makeInitialMarket, stepMarket, makeNews } from "./mockData.js";

// Pages
import Overview from "./pages/Overview.jsx";
import Markets from "./pages/Markets.jsx";
import Screener from "./pages/Screener.jsx";
import Portfolio from "./pages/Portfolio.jsx";
import Orders from "./pages/Orders.jsx";
import StrategyLab from "./pages/StrategyLab.jsx";
import Backtest from "./pages/Backtest.jsx";
import Risk from "./pages/Risk.jsx";
import NewsSentiment from "./pages/NewsSentiment.jsx";
import AIGathering from "./pages/AIGathering.jsx";
import Pipelines from "./pages/Pipelines.jsx";
import ModelLab from "./pages/ModelLab.jsx";
import Agents from "./pages/Agents.jsx";
import Monitoring from "./pages/Monitoring.jsx";
import EducationCenter from "./pages/EducationCenter.jsx";
import ProductInfo from "./pages/ProductInfo.jsx";

export default function App() {
  const [active, setActive] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const [cmdOpen, setCmdOpen] = useState(false);

  const [market, setMarket] = useState(() => makeInitialMarket());
  const [news, setNews] = useState([]);
  const [toast, setToast] = useState(null);

  /* ─────────────────────────────
     Live demo loops
  ───────────────────────────── */
  useEffect(() => {
    const t1 = setInterval(() => setMarket((m) => stepMarket(m)), 900);
    const t2 = setInterval(() => {
      const syms = Object.keys(market);
      const s = syms[Math.floor(Math.random() * syms.length)];
      setNews((n) => [makeNews(s), ...n].slice(0, 18));
    }, 2400);
    return () => {
      clearInterval(t1);
      clearInterval(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ─────────────────────────────
     ⌘K / Ctrl+K Command Palette
  ───────────────────────────── */
  useEffect(() => {
    const onKey = (e) => {
      const isK = (e.key || "").toLowerCase() === "k";
      const meta = e.metaKey || e.ctrlKey;
      if (meta && isK) {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ─────────────────────────────
     System snapshot (demo)
  ───────────────────────────── */
  const system = useMemo(
    () => ({
      mode: "PAPER / DEMO",
      pnlToday: "$ +4,820.55",
      positions: 9,
      orders: 14,
      var: "$ 18,420",
      exposure: "$ 220K",
      leverage: "1.6x",
      agentsRunning: 6,
      alpha: "0.74",
      drift: "Low",
      dataHealth: "99.2%",
      feeds: 7,
      lag: "120ms",
    }),
    []
  );

  const pipelines = useMemo(
    () => [
      {
        pipeline: "ticks → bars → features",
        stage: "Realtime",
        sla: "< 2s",
        owner: "DataOps",
      },
      {
        pipeline: "news → embed → sentiment",
        stage: "Streaming",
        sla: "< 10s",
        owner: "NLP",
      },
      {
        pipeline: "train: momentum-01",
        stage: "Nightly",
        sla: "02:00",
        owner: "Research",
      },
      {
        pipeline: "deploy: agent-pack A",
        stage: "On demand",
        sla: "< 3m",
        owner: "MLOps",
      },
    ],
    []
  );

  const courses = useMemo(
    () => [
      {
        id: "c1",
        track: "Foundations",
        title: "Market Basics + Order Types",
        level: "Beginner",
        duration: "45m",
        labs: "2",
      },
      {
        id: "c2",
        track: "Foundations",
        title: "Candles, Volume, Liquidity",
        level: "Beginner",
        duration: "60m",
        labs: "3",
      },
      {
        id: "c3",
        track: "Technical Analysis",
        title: "Support/Resistance + Trends",
        level: "Intermediate",
        duration: "75m",
        labs: "4",
      },
      {
        id: "c4",
        track: "Risk",
        title: "Position Sizing + Risk Rules",
        level: "Intermediate",
        duration: "55m",
        labs: "3",
      },
      {
        id: "c5",
        track: "Quant",
        title: "Returns, Volatility, Drawdown",
        level: "Intermediate",
        duration: "80m",
        labs: "3",
      },
      {
        id: "c6",
        track: "AI Trading",
        title: "Signals, Features, Leakage",
        level: "Advanced",
        duration: "90m",
        labs: "4",
      },
      {
        id: "c7",
        track: "Options",
        title: "Greeks + Simple Spreads",
        level: "Advanced",
        duration: "85m",
        labs: "3",
      },
    ],
    []
  );

  /* ─────────────────────────────
     Navigation
  ───────────────────────────── */
  const nav = useMemo(
    () => [
      {
        title: "Trade",
        right: <span className="ta-muted">Core</span>,
        items: [
          { key: "overview", label: "Dashboard", sub: "KPIs + pulse" },
          { key: "markets", label: "Markets", sub: "Charts + tape" },
          { key: "screener", label: "Screener", sub: "Filters + signals" },
          { key: "portfolio", label: "Portfolio", sub: "PnL + exposure" },
          { key: "orders", label: "Orders", sub: "Ticket + blotter" },
          { key: "risk", label: "Risk", sub: "Limits + VAR" },
          { key: "news", label: "News/Sentiment", sub: "AI scoring" },
        ],
      },
      {
        title: "Research",
        right: <span className="ta-muted">Lab</span>,
        items: [
          { key: "strategy", label: "Strategy Lab", sub: "Build playbooks" },
          { key: "backtest", label: "Backtesting", sub: "Runs + reports" },
          { key: "modellab", label: "Model Lab", sub: "Train + eval" },
        ],
      },
      {
        title: "AI Ops",
        right: <span className="ta-muted">Data</span>,
        items: [
          { key: "aigather", label: "AI Gathering", sub: "Feeds + features" },
          { key: "pipelines", label: "Pipelines", sub: "ETL + deploy" },
          { key: "agents", label: "Agents", sub: "Deploy + guardrails" },
          { key: "monitor", label: "Monitoring", sub: "Alerts + runbooks" },
        ],
      },
      {
        title: "Learn & Docs",
        right: <span className="ta-muted">Info</span>,
        items: [
          { key: "edu", label: "Education", sub: "AI tutor + sim" },
          { key: "info", label: "Product Info", sub: "Features + roadmap" },
        ],
      },
    ],
    []
  );

  /* ─────────────────────────────
     Command Palette actions
  ───────────────────────────── */
  const cmdActions = useMemo(() => {
    const pageActions = [];
    nav.forEach((g) =>
      g.items.forEach((it) =>
        pageActions.push({
          id: "page:" + it.key,
          label: it.label,
          hint: "Go to page • " + g.title,
          run: () => setActive(it.key),
        })
      )
    );

    const global = [
      {
        id: "act:newOrder",
        label: "New Order",
        hint: "Open order ticket",
        run: () => fire("newOrder"),
      },
      {
        id: "act:scan",
        label: "Run Screener Scan",
        hint: "Scan movers + signals",
        run: () => fire("runScan"),
      },
      {
        id: "act:deploy",
        label: "Deploy Agent Pack",
        hint: "Deploy agents (demo)",
        run: () => fire("deployAgent"),
      },
    ];

    const symbols = Object.values(market)
      .slice(0, 12)
      .map((m) => ({
        id: "sym:" + m.symbol,
        label: "Open " + m.symbol,
        hint: "Focus market chart",
        run: () => setActive("markets"),
      }));

    return [...global, ...pageActions, ...symbols];
  }, [nav, market]);

  function fire(kind) {
    const msg =
      kind === "newOrder"
        ? "Order Ticket opened (demo)"
        : kind === "runScan"
        ? "Screener scan running (demo)"
        : "Agent deployment queued (demo)";
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  }

  /* ─────────────────────────────
     Page router
  ───────────────────────────── */
  const props = { market, news, system, pipelines, courses };

  const page = (() => {
    switch (active) {
      case "overview":
        return <Overview {...props} />;
      case "markets":
        return <Markets {...props} />;
      case "screener":
        return <Screener {...props} />;
      case "portfolio":
        return <Portfolio {...props} />;
      case "orders":
        return <Orders {...props} />;
      case "strategy":
        return <StrategyLab {...props} />;
      case "backtest":
        return <Backtest {...props} />;
      case "risk":
        return <Risk {...props} />;
      case "news":
        return <NewsSentiment {...props} />;
      case "aigather":
        return <AIGathering {...props} />;
      case "pipelines":
        return <Pipelines {...props} />;
      case "modellab":
        return <ModelLab {...props} />;
      case "agents":
        return <Agents {...props} />;
      case "monitor":
        return <Monitoring {...props} />;
      case "edu":
        return <EducationCenter {...props} />;
      case "info":
        return <ProductInfo {...props} />;
      default:
        return <Overview {...props} />;
    }
  })();

  /* ─────────────────────────────
     Render
  ───────────────────────────── */
  return (
    <div className={"ta-shell " + (collapsed ? "ta-shellCollapsed" : "")}>
      <Sidebar
        nav={nav}
        active={active}
        setActive={setActive}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div className="ta-main">
        <TopBar
          market={market}
          search={search}
          setSearch={setSearch}
          onQuickAction={fire}
          activeLabel={active}
        />

        <div className="ta-content">
          {toast && (
            <Card
              title="Action"
              right={<Badge>OK</Badge>}
              style={{ marginBottom: 12 }}
            >
              <div style={{ fontFamily: "var(--mono)" }}>{toast}</div>
            </Card>
          )}
          {page}
        </div>

        <CommandPalette
          open={cmdOpen}
          onClose={() => setCmdOpen(false)}
          actions={cmdActions}
        />
      </div>
    </div>
  );
}
