// src/pages/Orders.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Card, Badge, Btn } from "../ui.jsx";
import Table from "../components/Table.jsx";
import LineChart from "../components/LineChart.jsx";
import Sparkline from "../components/Sparkline.jsx";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function nowHHMM() {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function fmtMoney(v) {
  const sign = v < 0 ? "-" : "";
  return `${sign}$${Math.abs(v).toFixed(2)}`;
}

function fmtNum(v, dp = 2) {
  return Number.isFinite(v) ? v.toFixed(dp) : "—";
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

function sideColor(side) {
  if (side === "BUY") return "ta-good";
  if (side === "SELL") return "ta-bad";
  return "";
}

function statusBadge(s) {
  if (s === "FILLED") return <Badge>Filled</Badge>;
  if (s === "PARTIAL") return <Badge>Partial</Badge>;
  if (s === "CANCELED") return <Badge>Cancelled</Badge>;
  if (s === "REJECTED") return <Badge>Rejected</Badge>;
  return <Badge>Open</Badge>;
}

function toSeries(vals) {
  // LineChart can take numbers now
  return vals;
}

export default function Orders({ market, system }) {
  const [tab, setTab] = useState("Ticket");
  const [acct, setAcct] = useState("Main");
  const [sym, setSym] = useState("AAPL");
  const [side, setSide] = useState("BUY");
  const [type, setType] = useState("LIMIT");
  const [tif, setTif] = useState("DAY");
  const [qty, setQty] = useState(25);
  const [limitPx, setLimitPx] = useState(0);
  const [stopPx, setStopPx] = useState(0);
  const [bracket, setBracket] = useState(true);
  const [tpPx, setTpPx] = useState(0);
  const [slPx, setSlPx] = useState(0);
  const [route, setRoute] = useState("SMART");
  const [slipBps, setSlipBps] = useState(4);
  const [confirm, setConfirm] = useState(true);

  const [filter, setFilter] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const [toast, setToast] = useState(null);
  const act = (m) => {
    setToast(m);
    setTimeout(() => setToast(null), 1800);
  };

  const symList = useMemo(() => {
    const arr = Object.values(market || {}).map((m) => m.symbol);
    const uniq = Array.from(new Set(arr));
    return uniq.slice(0, 40);
  }, [market]);

  const px = market?.[sym]?.price ?? 100;
  const series = market?.[sym]?.series ?? mkSeries(px);

  // Default prices when symbol changes
  useEffect(() => {
    const p = market?.[sym]?.price ?? 100;
    setLimitPx(Number(fmtNum(p, 2)));
    setStopPx(Number(fmtNum(p * 0.985, 2)));
    setTpPx(Number(fmtNum(p * 1.02, 2)));
    setSlPx(Number(fmtNum(p * 0.99, 2)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sym]);

  const est = useMemo(() => {
    const priceForEst =
      type === "MARKET" ? px : type === "STOP" ? stopPx || px : limitPx || px;

    const notional = qty * priceForEst;
    const fee = Math.max(0.5, notional * 0.0002); // demo
    const impact = notional * (slipBps / 10000);
    const estAllIn = notional + fee + impact;

    const riskPerShare = bracket
      ? Math.max(0, priceForEst - (slPx || priceForEst * 0.99))
      : 0;
    const rewardPerShare = bracket
      ? Math.max(0, (tpPx || priceForEst * 1.02) - priceForEst)
      : 0;

    const rr = bracket && riskPerShare > 0 ? rewardPerShare / riskPerShare : 0;

    return { priceForEst, notional, fee, impact, estAllIn, rr };
  }, [qty, type, px, limitPx, stopPx, slipBps, bracket, tpPx, slPx]);

  const riskGuard = useMemo(() => {
    const maxNotional = acct === "Demo" ? 250000 : 500000;
    const maxQty = 5000;
    const okNotional = est.notional <= maxNotional;
    const okQty = qty <= maxQty;
    const ok = okNotional && okQty;
    return {
      ok,
      maxNotional,
      maxQty,
      issues: [
        !okNotional ? `Notional exceeds ${fmtMoney(maxNotional)} cap` : null,
        !okQty ? `Qty exceeds ${maxQty} cap` : null,
      ].filter(Boolean),
    };
  }, [acct, est.notional, qty]);

  const [orders, setOrders] = useState(() => seedOrders());
  // Live-look ticker updates to orders (fills/partials)
  useEffect(() => {
    const t = setInterval(() => {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.status !== "OPEN" && o.status !== "PARTIAL") return o;
          const p = market?.[o.symbol]?.price ?? o.last;
          const chance = Math.random();
          // demo fill behavior
          if (o.type === "MARKET" && chance > 0.65) {
            const fill = clamp(
              o.qty - o.filled,
              0,
              Math.ceil(o.qty * 0.5 * Math.random()) + 1
            );
            const filled = clamp(o.filled + fill, 0, o.qty);
            const status = filled >= o.qty ? "FILLED" : "PARTIAL";
            return { ...o, filled, status, last: p };
          }
          if (o.type === "LIMIT") {
            const hit =
              (o.side === "BUY" && p <= o.limitPx) ||
              (o.side === "SELL" && p >= o.limitPx);
            if (hit && chance > 0.62) {
              const fill = clamp(
                o.qty - o.filled,
                0,
                Math.ceil(o.qty * 0.4 * Math.random()) + 1
              );
              const filled = clamp(o.filled + fill, 0, o.qty);
              const status = filled >= o.qty ? "FILLED" : "PARTIAL";
              return { ...o, filled, status, last: p };
            }
          }
          if (o.type === "STOP") {
            const trig =
              (o.side === "BUY" && p >= o.stopPx) ||
              (o.side === "SELL" && p <= o.stopPx);
            if (trig && chance > 0.65) {
              const fill = clamp(
                o.qty - o.filled,
                0,
                Math.ceil(o.qty * 0.45 * Math.random()) + 1
              );
              const filled = clamp(o.filled + fill, 0, o.qty);
              const status = filled >= o.qty ? "FILLED" : "PARTIAL";
              return { ...o, filled, status, last: p };
            }
          }
          return { ...o, last: p };
        })
      );
    }, 950);
    return () => clearInterval(t);
  }, [market]);

  const filteredOrders = useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return orders;
    return orders.filter((o) =>
      (o.symbol + " " + o.id + " " + o.status + " " + o.side + " " + o.type)
        .toLowerCase()
        .includes(f)
    );
  }, [orders, filter]);

  useEffect(() => {
    if (!selectedId && orders.length) setSelectedId(orders[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders.length]);

  const selected = useMemo(
    () => orders.find((o) => o.id === selectedId),
    [orders, selectedId]
  );

  const kpis = useMemo(() => {
    const open = orders.filter(
      (o) => o.status === "OPEN" || o.status === "PARTIAL"
    );
    const filled = orders.filter((o) => o.status === "FILLED");
    const canceled = orders.filter((o) => o.status === "CANCELED");
    const rej = orders.filter((o) => o.status === "REJECTED");

    const openNotional = sum(
      open,
      (o) =>
        (o.type === "MARKET"
          ? market?.[o.symbol]?.price ?? o.last
          : o.limitPx ?? o.last) *
        (o.qty - o.filled)
    );
    const filledNotional = sum(filled, (o) => (o.avgFillPx ?? o.last) * o.qty);

    return {
      openCount: open.length,
      filledCount: filled.length,
      canceledCount: canceled.length,
      rejectedCount: rej.length,
      openNotional,
      filledNotional,
    };
  }, [orders, market]);

  function placeOrder() {
    if (!riskGuard.ok) {
      act("Order blocked by risk guardrails (demo).");
      return;
    }
    if (confirm && bracket && (!tpPx || !slPx)) {
      act("Bracket enabled: set TP and SL first.");
      return;
    }
    const id = "ORD-" + uid().slice(0, 8).toUpperCase();
    const pFor =
      type === "MARKET" ? px : type === "STOP" ? stopPx || px : limitPx || px;

    const o = {
      id,
      time: nowHHMM(),
      account: acct,
      symbol: sym,
      side,
      type,
      tif,
      qty: Number(qty) || 0,
      filled: 0,
      status: "OPEN",
      limitPx: type === "LIMIT" ? Number(limitPx) : null,
      stopPx: type === "STOP" ? Number(stopPx) : null,
      last: px,
      avgFillPx: null,
      route,
      bracket,
      tpPx: bracket ? Number(tpPx) : null,
      slPx: bracket ? Number(slPx) : null,
      notes: bracket ? "Bracket attached" : "—",
      trail: null,
      createdPx: pFor,
    };

    setOrders((prev) => [o, ...prev]);
    setSelectedId(id);
    act(`Placed ${side} ${qty} ${sym} (${type}) via ${route} (demo)`);
    setTab("Blotter");
  }

  function cancelOrder(id) {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: "CANCELED" } : o))
    );
    act(`Canceled ${id} (demo)`);
  }

  function replaceOrder(id) {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        // demo: nudge limit price slightly toward market
        const mpx = market?.[o.symbol]?.price ?? o.last;
        if (o.type !== "LIMIT") return o;
        const newPx =
          o.side === "BUY"
            ? Math.min(o.limitPx + Math.abs(mpx * 0.002), mpx)
            : Math.max(o.limitPx - Math.abs(mpx * 0.002), mpx);
        return {
          ...o,
          limitPx: Number(newPx.toFixed(2)),
          notes: "Replaced (demo)",
        };
      })
    );
    act(`Replaced ${id} (demo)`);
  }

  function quickFill(id) {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        if (o.status === "CANCELED" || o.status === "REJECTED") return o;
        const p = market?.[o.symbol]?.price ?? o.last;
        return {
          ...o,
          status: "FILLED",
          filled: o.qty,
          avgFillPx: Number(p.toFixed(2)),
          last: p,
        };
      })
    );
    act(`Force-filled ${id} (demo)`);
  }

  // Live-look orderbook for selected symbol
  const book = useMemo(() => mkBook(px), [px]);

  // Ticket preview chart series
  const ticketSeries = useMemo(() => {
    const tail = (series || []).slice(-120);
    return toSeries(tail);
  }, [series]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Header */}
      <Card
        title="Orders & Execution"
        right={<Badge>{system?.mode || "DEMO"}</Badge>}
      >
        <div
          className="ta-row"
          style={{ alignItems: "center", flexWrap: "wrap" }}
        >
          <Btn
            variant={tab === "Ticket" ? "primary" : undefined}
            onClick={() => setTab("Ticket")}
          >
            Order Ticket
          </Btn>
          <Btn
            variant={tab === "Blotter" ? "primary" : undefined}
            onClick={() => setTab("Blotter")}
          >
            Order Blotter
          </Btn>
          <Btn
            variant={tab === "Algo" ? "primary" : undefined}
            onClick={() => setTab("Algo")}
          >
            Algo Router
          </Btn>
          <Btn
            variant={tab === "Risk" ? "primary" : undefined}
            onClick={() => setTab("Risk")}
          >
            Pre-Trade Risk
          </Btn>

          <span className="ta-muted" style={{ marginLeft: "auto" }}>
            Account:
          </span>
          <Btn
            variant={acct === "Main" ? "primary" : undefined}
            onClick={() => setAcct("Main")}
          >
            Main
          </Btn>
          <Btn
            variant={acct === "IRA" ? "primary" : undefined}
            onClick={() => setAcct("IRA")}
          >
            IRA
          </Btn>
          <Btn
            variant={acct === "Demo" ? "primary" : undefined}
            onClick={() => setAcct("Demo")}
          >
            Demo
          </Btn>

          <Btn onClick={() => act("Refreshed broker connection (demo)")}>
            Reconnect
          </Btn>
          <Btn
            variant="primary"
            onClick={() => act("Synced broker state (demo)")}
          >
            Sync
          </Btn>
        </div>
      </Card>

      {toast && (
        <Card title="Action" right={<Badge>OK</Badge>}>
          <div style={{ fontFamily: "var(--mono)" }}>{toast}</div>
        </Card>
      )}

      {/* KPIs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 12,
        }}
      >
        <Card title="Open Orders" right={<Badge>Live</Badge>}>
          <div className="ta-cardValue">{kpis.openCount}</div>
          <div className="ta-muted">
            Open Notional: {fmtMoney(kpis.openNotional)}
          </div>
        </Card>
        <Card title="Filled Today" right={<Badge>Exec</Badge>}>
          <div className="ta-cardValue">{kpis.filledCount}</div>
          <div className="ta-muted">
            Filled Notional: {fmtMoney(kpis.filledNotional)}
          </div>
        </Card>
        <Card title="Cancelled" right={<Badge>Ops</Badge>}>
          <div className="ta-cardValue">{kpis.canceledCount}</div>
          <div className="ta-muted">Session controls</div>
        </Card>
        <Card title="Rejected" right={<Badge>Risk</Badge>}>
          <div className="ta-cardValue">{kpis.rejectedCount}</div>
          <div className="ta-muted">Compliance + checks</div>
        </Card>
        <Card title="Slippage Budget" right={<Badge>Bps</Badge>}>
          <div className="ta-cardValue">{slipBps} bps</div>
          <div className="ta-muted">Route: {route}</div>
        </Card>
      </div>

      {/* BIG TICKET | MED BLOTTER | SMALL DETAILS */}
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
        {/* Left: Ticket (BIGGER) */}
        <div style={{ minWidth: 0 }}>
          {tab === "Ticket" && (
            <>
              <Card
                title="Order Ticket"
                right={<Badge>Execution</Badge>}
                style={{ minHeight: 660 }}
              >
                <div className="ta-row" style={{ flexWrap: "wrap", gap: 10 }}>
                  <div style={{ minWidth: 220, flex: 1 }}>
                    <div className="ta-muted" style={{ marginBottom: 6 }}>
                      Symbol
                    </div>
                    <select
                      className="ta-input"
                      value={sym}
                      onChange={(e) => setSym(e.target.value)}
                      style={{ width: "100%" }}
                    >
                      {symList.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ minWidth: 160 }}>
                    <div className="ta-muted" style={{ marginBottom: 6 }}>
                      Side
                    </div>
                    <div className="ta-row">
                      <Btn
                        variant={side === "BUY" ? "primary" : undefined}
                        onClick={() => setSide("BUY")}
                      >
                        BUY
                      </Btn>
                      <Btn
                        variant={side === "SELL" ? "primary" : undefined}
                        onClick={() => setSide("SELL")}
                      >
                        SELL
                      </Btn>
                    </div>
                  </div>

                  <div style={{ minWidth: 200 }}>
                    <div className="ta-muted" style={{ marginBottom: 6 }}>
                      Type
                    </div>
                    <div className="ta-row" style={{ flexWrap: "wrap" }}>
                      <Btn
                        variant={type === "MARKET" ? "primary" : undefined}
                        onClick={() => setType("MARKET")}
                      >
                        MARKET
                      </Btn>
                      <Btn
                        variant={type === "LIMIT" ? "primary" : undefined}
                        onClick={() => setType("LIMIT")}
                      >
                        LIMIT
                      </Btn>
                      <Btn
                        variant={type === "STOP" ? "primary" : undefined}
                        onClick={() => setType("STOP")}
                      >
                        STOP
                      </Btn>
                    </div>
                  </div>

                  <div style={{ minWidth: 140 }}>
                    <div className="ta-muted" style={{ marginBottom: 6 }}>
                      TIF
                    </div>
                    <select
                      className="ta-input"
                      value={tif}
                      onChange={(e) => setTif(e.target.value)}
                      style={{ width: "100%" }}
                    >
                      <option value="DAY">DAY</option>
                      <option value="GTC">GTC</option>
                      <option value="IOC">IOC</option>
                      <option value="FOK">FOK</option>
                    </select>
                  </div>

                  <div style={{ minWidth: 140 }}>
                    <div className="ta-muted" style={{ marginBottom: 6 }}>
                      Qty
                    </div>
                    <input
                      className="ta-input"
                      type="number"
                      value={qty}
                      min={0}
                      onChange={(e) => setQty(Number(e.target.value || 0))}
                    />
                  </div>

                  <div style={{ minWidth: 160 }}>
                    <div className="ta-muted" style={{ marginBottom: 6 }}>
                      Route
                    </div>
                    <select
                      className="ta-input"
                      value={route}
                      onChange={(e) => setRoute(e.target.value)}
                      style={{ width: "100%" }}
                    >
                      <option value="SMART">SMART</option>
                      <option value="ARCA">ARCA</option>
                      <option value="NASDAQ">NASDAQ</option>
                      <option value="IEX">IEX</option>
                      <option value="DARK">DARK</option>
                    </select>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 12,
                    marginTop: 12,
                    minWidth: 0,
                  }}
                >
                  <Card title="Market" right={<Badge>{sym}</Badge>}>
                    <div className="ta-muted" style={{ lineHeight: 1.9 }}>
                      Last:{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtNum(px, 2)}
                      </b>
                      <br />
                      Spread (demo):{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtNum(px * 0.0008, 4)}
                      </b>
                      <br />
                      Vol (demo):{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {(
                          1200000 + Math.floor(Math.random() * 800000)
                        ).toLocaleString()}
                      </b>
                      <br />
                      Regime:{" "}
                      <b style={{ color: "var(--text)" }}>
                        {px % 2 > 1 ? "Risk-On" : "Choppy"}
                      </b>
                    </div>
                    <div
                      className="ta-row"
                      style={{ marginTop: 10, flexWrap: "wrap" }}
                    >
                      <Btn onClick={() => setQty(10)}>Qty 10</Btn>
                      <Btn onClick={() => setQty(50)}>Qty 50</Btn>
                      <Btn onClick={() => setQty(100)}>Qty 100</Btn>
                      <Btn onClick={() => act("Opened full chart (demo)")}>
                        Open Chart
                      </Btn>
                    </div>
                  </Card>

                  <Card title="Pricing" right={<Badge>{type}</Badge>}>
                    <div className="ta-row" style={{ flexWrap: "wrap" }}>
                      <div style={{ minWidth: 160, flex: 1 }}>
                        <div className="ta-muted" style={{ marginBottom: 6 }}>
                          Limit
                        </div>
                        <input
                          className="ta-input"
                          type="number"
                          value={limitPx}
                          onChange={(e) =>
                            setLimitPx(Number(e.target.value || 0))
                          }
                          disabled={type !== "LIMIT"}
                        />
                      </div>
                      <div style={{ minWidth: 160, flex: 1 }}>
                        <div className="ta-muted" style={{ marginBottom: 6 }}>
                          Stop
                        </div>
                        <input
                          className="ta-input"
                          type="number"
                          value={stopPx}
                          onChange={(e) =>
                            setStopPx(Number(e.target.value || 0))
                          }
                          disabled={type !== "STOP"}
                        />
                      </div>
                      <div style={{ minWidth: 160, flex: 1 }}>
                        <div className="ta-muted" style={{ marginBottom: 6 }}>
                          Slippage (bps)
                        </div>
                        <input
                          className="ta-input"
                          type="number"
                          value={slipBps}
                          min={0}
                          max={50}
                          onChange={(e) =>
                            setSlipBps(Number(e.target.value || 0))
                          }
                        />
                      </div>
                    </div>

                    <div
                      className="ta-muted"
                      style={{ marginTop: 10, lineHeight: 1.9 }}
                    >
                      Est Px:{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtNum(est.priceForEst, 2)}
                      </b>
                      <br />
                      Notional:{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtMoney(est.notional)}
                      </b>
                      <br />
                      Fees (demo):{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtMoney(est.fee)}
                      </b>
                      <br />
                      Impact (demo):{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtMoney(est.impact)}
                      </b>
                      <br />
                      All-In:{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtMoney(est.estAllIn)}
                      </b>
                    </div>
                  </Card>

                  <Card title="Bracket / Risk" right={<Badge>OCO</Badge>}>
                    <div
                      className="ta-row"
                      style={{ alignItems: "center", flexWrap: "wrap" }}
                    >
                      <Btn
                        variant={bracket ? "primary" : undefined}
                        onClick={() => setBracket(true)}
                      >
                        Bracket ON
                      </Btn>
                      <Btn
                        variant={!bracket ? "primary" : undefined}
                        onClick={() => setBracket(false)}
                      >
                        Bracket OFF
                      </Btn>
                      <Btn
                        onClick={() =>
                          act("Loaded preset: Conservative (demo)")
                        }
                      >
                        Conservative
                      </Btn>
                      <Btn
                        onClick={() => act("Loaded preset: Aggressive (demo)")}
                      >
                        Aggressive
                      </Btn>
                    </div>

                    <div
                      className="ta-row"
                      style={{ marginTop: 10, flexWrap: "wrap" }}
                    >
                      <div style={{ minWidth: 160, flex: 1 }}>
                        <div className="ta-muted" style={{ marginBottom: 6 }}>
                          Take Profit
                        </div>
                        <input
                          className="ta-input"
                          type="number"
                          value={tpPx}
                          onChange={(e) => setTpPx(Number(e.target.value || 0))}
                          disabled={!bracket}
                        />
                      </div>
                      <div style={{ minWidth: 160, flex: 1 }}>
                        <div className="ta-muted" style={{ marginBottom: 6 }}>
                          Stop Loss
                        </div>
                        <input
                          className="ta-input"
                          type="number"
                          value={slPx}
                          onChange={(e) => setSlPx(Number(e.target.value || 0))}
                          disabled={!bracket}
                        />
                      </div>
                    </div>

                    <div
                      className="ta-muted"
                      style={{ marginTop: 10, lineHeight: 1.9 }}
                    >
                      R/R (demo):{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtNum(est.rr, 2)}
                      </b>
                      <br />
                      Guard:{" "}
                      <b style={{ color: "var(--text)" }}>
                        {riskGuard.ok ? "PASS" : "BLOCK"}
                      </b>
                      {!riskGuard.ok ? (
                        <>
                          <br />
                          <span style={{ color: "rgba(255,140,140,.9)" }}>
                            {riskGuard.issues.join(" • ")}
                          </span>
                        </>
                      ) : null}
                    </div>

                    <div
                      className="ta-row"
                      style={{ marginTop: 10, alignItems: "center" }}
                    >
                      <Btn
                        variant={confirm ? "primary" : undefined}
                        onClick={() => setConfirm((x) => !x)}
                      >
                        Confirmations {confirm ? "ON" : "OFF"}
                      </Btn>
                      <Btn variant="primary" onClick={placeOrder}>
                        Place Order
                      </Btn>
                    </div>
                  </Card>
                </div>

                <Card
                  title="Mini Chart (live-look)"
                  right={<Badge>Trend</Badge>}
                  style={{ marginTop: 12 }}
                >
                  <LineChart series={ticketSeries} height={210} />
                </Card>
              </Card>
            </>
          )}

          {tab !== "Ticket" && (
            <Card
              title="Ticket Shortcuts"
              right={<Badge>Quick</Badge>}
              style={{ minHeight: 180 }}
            >
              <div className="ta-row" style={{ flexWrap: "wrap" }}>
                <Btn variant="primary" onClick={() => setTab("Ticket")}>
                  Open Ticket
                </Btn>
                <Btn
                  onClick={() => {
                    setSide("BUY");
                    setType("MARKET");
                  }}
                >
                  Buy MKT
                </Btn>
                <Btn
                  onClick={() => {
                    setSide("SELL");
                    setType("MARKET");
                  }}
                >
                  Sell MKT
                </Btn>
                <Btn
                  onClick={() => {
                    setType("LIMIT");
                    setLimitPx(Number((px * 0.998).toFixed(2)));
                  }}
                >
                  Set Limit
                </Btn>
                <Btn onClick={() => act("Loaded scalping template (demo)")}>
                  Scalp Template
                </Btn>
                <Btn onClick={() => act("Loaded swing template (demo)")}>
                  Swing Template
                </Btn>
              </div>
              <div
                className="ta-muted"
                style={{ marginTop: 10, lineHeight: 1.8 }}
              >
                Use the blotter + details to manage open orders and view
                execution quality.
              </div>
            </Card>
          )}
        </div>

        {/* Middle: Blotter (MED) */}
        <div style={{ minWidth: 0 }}>
          <Card
            title="Order Blotter"
            right={<Badge>{filteredOrders.length}</Badge>}
            style={{ minHeight: 660 }}
          >
            <div className="ta-row" style={{ marginBottom: 10 }}>
              <input
                className="ta-input"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search id / symbol / status / type…"
                style={{ flex: 1, minWidth: 0 }}
              />
              <Btn onClick={() => act("Exported blotter CSV (demo)")}>
                Export
              </Btn>
            </div>

            <div style={{ maxHeight: 560, overflow: "auto", minWidth: 0 }}>
              <Table
                columns={[
                  {
                    key: "time",
                    label: "Time",
                    render: (r) => (
                      <span style={{ fontFamily: "var(--mono)" }}>
                        {r.time}
                      </span>
                    ),
                  },
                  {
                    key: "id",
                    label: "Order",
                    render: (r) => (
                      <button
                        className={
                          "ta-btn " +
                          (r.id === selectedId ? "ta-btnPrimary" : "")
                        }
                        style={{ padding: "7px 10px" }}
                        onClick={() => setSelectedId(r.id)}
                      >
                        {r.id}
                      </button>
                    ),
                  },
                  {
                    key: "symbol",
                    label: "Sym",
                    render: (r) => (
                      <span style={{ fontFamily: "var(--mono)" }}>
                        {r.symbol}
                      </span>
                    ),
                  },
                  {
                    key: "side",
                    label: "Side",
                    render: (r) => (
                      <span
                        className={sideColor(r.side)}
                        style={{ fontFamily: "var(--mono)" }}
                      >
                        {r.side}
                      </span>
                    ),
                  },
                  {
                    key: "type",
                    label: "Type",
                    render: (r) => (
                      <span style={{ fontFamily: "var(--mono)" }}>
                        {r.type}
                      </span>
                    ),
                  },
                  {
                    key: "status",
                    label: "Status",
                    render: (r) => statusBadge(r.status),
                  },
                  {
                    key: "fill",
                    label: "Fill",
                    render: (r) => (
                      <span style={{ fontFamily: "var(--mono)" }}>
                        {r.filled}/{r.qty}
                      </span>
                    ),
                  },
                  {
                    key: "trend",
                    label: "Trend",
                    render: (r) => (
                      <Sparkline
                        series={(
                          market?.[r.symbol]?.series || mkSeries(r.last)
                        ).slice(-40)}
                      />
                    ),
                  },
                ]}
                rows={filteredOrders}
                rowKey={(r) => r.id}
              />
            </div>
          </Card>
        </div>

        {/* Right: Details (SMALL) */}
        <div style={{ minWidth: 0 }}>
          <Card
            title="Order Details"
            right={<Badge>{selected?.symbol || "—"}</Badge>}
            style={{ minHeight: 660 }}
          >
            {!selected ? (
              <div className="ta-muted">Select an order.</div>
            ) : (
              <>
                <div className="ta-muted" style={{ lineHeight: 1.9 }}>
                  ID:{" "}
                  <b
                    style={{ color: "var(--text)", fontFamily: "var(--mono)" }}
                  >
                    {selected.id}
                  </b>
                  <br />
                  Time:{" "}
                  <b
                    style={{ color: "var(--text)", fontFamily: "var(--mono)" }}
                  >
                    {selected.time}
                  </b>
                  <br />
                  Account:{" "}
                  <b style={{ color: "var(--text)" }}>{selected.account}</b>
                  <br />
                  Symbol:{" "}
                  <b
                    style={{ color: "var(--text)", fontFamily: "var(--mono)" }}
                  >
                    {selected.symbol}
                  </b>
                  <br />
                  Side:{" "}
                  <b
                    className={sideColor(selected.side)}
                    style={{ fontFamily: "var(--mono)" }}
                  >
                    {selected.side}
                  </b>
                  <br />
                  Type:{" "}
                  <b
                    style={{ color: "var(--text)", fontFamily: "var(--mono)" }}
                  >
                    {selected.type}
                  </b>
                  <br />
                  TIF:{" "}
                  <b
                    style={{ color: "var(--text)", fontFamily: "var(--mono)" }}
                  >
                    {selected.tif}
                  </b>
                  <br />
                  Status:{" "}
                  <b style={{ color: "var(--text)" }}>{selected.status}</b>
                  <br />
                  Filled:{" "}
                  <b
                    style={{ color: "var(--text)", fontFamily: "var(--mono)" }}
                  >
                    {selected.filled}/{selected.qty}
                  </b>
                  <br />
                  Last:{" "}
                  <b
                    style={{ color: "var(--text)", fontFamily: "var(--mono)" }}
                  >
                    {fmtNum(selected.last, 2)}
                  </b>
                  <br />
                  {selected.type === "LIMIT" ? (
                    <>
                      Limit:{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtNum(selected.limitPx, 2)}
                      </b>
                      <br />
                    </>
                  ) : null}
                  {selected.type === "STOP" ? (
                    <>
                      Stop:{" "}
                      <b
                        style={{
                          color: "var(--text)",
                          fontFamily: "var(--mono)",
                        }}
                      >
                        {fmtNum(selected.stopPx, 2)}
                      </b>
                      <br />
                    </>
                  ) : null}
                  Route:{" "}
                  <b
                    style={{ color: "var(--text)", fontFamily: "var(--mono)" }}
                  >
                    {selected.route}
                  </b>
                  <br />
                  Bracket:{" "}
                  <b style={{ color: "var(--text)" }}>
                    {selected.bracket ? "ON" : "OFF"}
                  </b>
                  <br />
                  Notes:{" "}
                  <b style={{ color: "var(--text)" }}>{selected.notes}</b>
                </div>

                <div
                  className="ta-row"
                  style={{ marginTop: 12, flexWrap: "wrap" }}
                >
                  <Btn
                    variant="primary"
                    onClick={() => act("Opened modify ticket (demo)")}
                  >
                    Modify
                  </Btn>
                  <Btn onClick={() => replaceOrder(selected.id)}>Replace</Btn>
                  <Btn onClick={() => quickFill(selected.id)}>Force Fill</Btn>
                  <Btn variant="bad" onClick={() => cancelOrder(selected.id)}>
                    Cancel
                  </Btn>
                </div>

                <Card
                  title="Orderbook (demo)"
                  right={<Badge>Depth</Badge>}
                  style={{ marginTop: 12 }}
                >
                  <OrderBook book={book} px={px} />
                </Card>

                <Card
                  title="Execution Quality (demo)"
                  right={<Badge>Metrics</Badge>}
                  style={{ marginTop: 12 }}
                >
                  <ExecQuality selected={selected} marketPx={px} />
                </Card>
              </>
            )}
          </Card>
        </div>
      </div>

      {/* Bottom panels for other tabs */}
      {tab === "Algo" && (
        <Card title="Algo Router" right={<Badge>Smart</Badge>}>
          <div className="ta-row" style={{ flexWrap: "wrap" }}>
            <Btn variant="primary" onClick={() => act("Enabled TWAP (demo)")}>
              TWAP
            </Btn>
            <Btn onClick={() => act("Enabled VWAP (demo)")}>VWAP</Btn>
            <Btn onClick={() => act("Enabled POV (demo)")}>POV</Btn>
            <Btn onClick={() => act("Enabled Iceberg (demo)")}>Iceberg</Btn>
            <Btn onClick={() => act("Enabled Dark Sweep (demo)")}>
              Dark Sweep
            </Btn>
            <Btn variant="bad" onClick={() => act("Killed strategy (demo)")}>
              Kill
            </Btn>
          </div>
          <div className="ta-muted" style={{ marginTop: 10, lineHeight: 1.8 }}>
            Demo router UI. Hook to your execution engine to route orders across
            venues, minimize impact, and enforce risk.
          </div>
        </Card>
      )}

      {tab === "Risk" && (
        <Card title="Pre-Trade Risk" right={<Badge>Guardrails</Badge>}>
          <div className="ta-muted" style={{ lineHeight: 1.9 }}>
            • Max Notional:{" "}
            <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
              {fmtMoney(riskGuard.maxNotional)}
            </b>
            <br />• Max Qty:{" "}
            <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
              {riskGuard.maxQty}
            </b>
            <br />• Current Notional:{" "}
            <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
              {fmtMoney(est.notional)}
            </b>
            <br />• Status:{" "}
            <b style={{ color: "var(--text)" }}>
              {riskGuard.ok ? "PASS" : "BLOCK"}
            </b>
          </div>
          {!riskGuard.ok ? (
            <div
              style={{
                marginTop: 10,
                color: "rgba(255,140,140,.9)",
                lineHeight: 1.8,
              }}
            >
              {riskGuard.issues.map((x) => (
                <div key={x}>• {x}</div>
              ))}
            </div>
          ) : null}
        </Card>
      )}
    </div>
  );
}

/* ---------- Subcomponents ---------- */

function OrderBook({ book, px }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
      <div>
        <div className="ta-muted" style={{ marginBottom: 6 }}>
          Bids
        </div>
        {book.bids.map((b, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: "var(--mono)",
              marginBottom: 4,
            }}
          >
            <span className="ta-good">{b.p.toFixed(2)}</span>
            <span style={{ opacity: 0.9 }}>{b.sz}</span>
          </div>
        ))}
      </div>
      <div>
        <div className="ta-muted" style={{ marginBottom: 6 }}>
          Asks
        </div>
        {book.asks.map((a, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: "var(--mono)",
              marginBottom: 4,
            }}
          >
            <span className="ta-bad">{a.p.toFixed(2)}</span>
            <span style={{ opacity: 0.9 }}>{a.sz}</span>
          </div>
        ))}
      </div>

      <div style={{ gridColumn: "1 / -1", marginTop: 8 }} className="ta-muted">
        Mid:{" "}
        <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
          {px.toFixed(2)}
        </b>{" "}
        • Spread:{" "}
        <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
          {" "}
          {(px * 0.0008).toFixed(4)}
        </b>
      </div>
    </div>
  );
}

function ExecQuality({ selected, marketPx }) {
  const refPx =
    selected.avgFillPx ?? selected.createdPx ?? selected.last ?? marketPx;
  const slip = ((refPx - marketPx) / Math.max(0.01, marketPx)) * 100;
  const good = selected.side === "BUY" ? slip <= 0 : slip >= 0;

  return (
    <div className="ta-muted" style={{ lineHeight: 1.9 }}>
      Ref Px:{" "}
      <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
        {Number(refPx).toFixed(2)}
      </b>
      <br />
      Mkt Px:{" "}
      <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
        {Number(marketPx).toFixed(2)}
      </b>
      <br />
      Slippage (demo):{" "}
      <b
        className={good ? "ta-good" : "ta-bad"}
        style={{ fontFamily: "var(--mono)" }}
      >
        {fmtPct(slip)}
      </b>
      <br />
      Venue Score (demo):{" "}
      <b style={{ color: "var(--text)", fontFamily: "var(--mono)" }}>
        {70 + Math.floor(Math.random() * 25)}/100
      </b>
      <br />
      Fill Quality:{" "}
      <b style={{ color: "var(--text)" }}>
        {selected.status === "FILLED" ? "Complete" : "In Progress"}
      </b>
    </div>
  );
}

/* ---------- Demo Data ---------- */

function seedOrders() {
  const syms = [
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
    "XAUUSD",
    "OIL",
  ];
  const types = ["LIMIT", "MARKET", "STOP"];
  const sides = ["BUY", "SELL"];
  const statuses = ["OPEN", "PARTIAL", "FILLED", "CANCELED"];

  const rows = [];
  for (let i = 0; i < 18; i++) {
    const symbol = syms[i % syms.length];
    const type = types[i % types.length];
    const side = sides[i % sides.length];
    const status = statuses[(i + 1) % statuses.length];
    const qty = 10 + Math.floor(Math.random() * 140);
    const filled =
      status === "FILLED"
        ? qty
        : status === "PARTIAL"
        ? Math.floor(qty * (0.2 + Math.random() * 0.6))
        : 0;

    const basePx = 90 + Math.random() * 90;
    const limitPx =
      type === "LIMIT"
        ? Number((basePx * (side === "BUY" ? 0.997 : 1.003)).toFixed(2))
        : null;
    const stopPx =
      type === "STOP"
        ? Number((basePx * (side === "BUY" ? 1.004 : 0.996)).toFixed(2))
        : null;

    rows.push({
      id: "ORD-" + uid().slice(0, 8).toUpperCase(),
      time: `${String(9 + (i % 7)).padStart(2, "0")}:${String(
        10 + ((i * 3) % 50)
      ).padStart(2, "0")}`,
      account: i % 3 === 0 ? "IRA" : "Main",
      symbol,
      side,
      type,
      tif: i % 4 === 0 ? "GTC" : "DAY",
      qty,
      filled,
      status,
      limitPx,
      stopPx,
      last: basePx,
      avgFillPx:
        status === "FILLED"
          ? Number((basePx * (0.995 + Math.random() * 0.01)).toFixed(2))
          : null,
      route: i % 5 === 0 ? "IEX" : "SMART",
      bracket: i % 2 === 0,
      tpPx: i % 2 === 0 ? Number((basePx * 1.02).toFixed(2)) : null,
      slPx: i % 2 === 0 ? Number((basePx * 0.99).toFixed(2)) : null,
      notes: i % 2 === 0 ? "Bracket attached" : "—",
      trail: null,
      createdPx: basePx,
    });
  }
  return rows;
}

function mkSeries(last) {
  const arr = [];
  let x = last * (0.94 + Math.random() * 0.08);
  for (let i = 0; i < 140; i++) {
    x += (Math.random() - 0.5) * last * 0.01;
    arr.push(Math.max(0.01, x));
  }
  return arr;
}

function mkBook(px) {
  const bids = [];
  const asks = [];
  for (let i = 0; i < 6; i++) {
    bids.push({
      p: px - (i + 1) * (px * 0.0006),
      sz: 100 + Math.floor(Math.random() * 900),
    });
    asks.push({
      p: px + (i + 1) * (px * 0.0006),
      sz: 100 + Math.floor(Math.random() * 900),
    });
  }
  return { bids, asks };
}
