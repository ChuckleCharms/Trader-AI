import React from "react";
import { Btn } from "../ui.jsx";
import TickerTape from "./TickerTape.jsx";

export default function TopBar({
  market,
  search,
  setSearch,
  onQuickAction,
  activeLabel,
}) {
  return (
    <div className="ta-top">
      <div className="ta-topLeft">
        <div className="ta-topTitle">
          <b>{activeLabel || "Dashboard"}</b>
          <span>Global command bar</span>
        </div>
      </div>

      <div className="ta-topMid">
        <input
          className="ta-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search symbol • run scan • open page…"
          style={{ flex: 1, minWidth: 260 }}
        />
        <Btn variant="primary" onClick={() => onQuickAction("newOrder")}>
          New Order
        </Btn>
        <Btn onClick={() => onQuickAction("runScan")}>Scan</Btn>
        <Btn onClick={() => onQuickAction("deployAgent")}>Deploy Agent</Btn>
      </div>

      <div className="ta-topRight" style={{ width: 520 }}>
        <TickerTape market={market} />
      </div>
    </div>
  );
}
