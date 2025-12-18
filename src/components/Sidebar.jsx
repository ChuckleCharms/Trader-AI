import React, { useMemo } from "react";

export default function Sidebar({
  nav,
  active,
  setActive,
  collapsed,
  setCollapsed,
}) {
  const flat = useMemo(() => {
    const all = [];
    nav.forEach((g) =>
      g.items.forEach((i) => all.push({ ...i, group: g.title }))
    );
    return all;
  }, [nav]);

  return (
    <aside className={"ta-side " + (collapsed ? "ta-sideCollapsed" : "")}>
      <div className="ta-logoRow">
        <div className="ta-mark" />
        <div className="ta-logoText">
          <b>TRADER AI</b>
          <div>Trading OS • AI Ops • Education</div>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <button
            className="ta-btn"
            onClick={() => setCollapsed(!collapsed)}
            title="Collapse sidebar"
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="ta-sideSearch">
          <input
            className="ta-input"
            placeholder="Jump to page…"
            onChange={(e) => {
              const q = e.target.value.trim().toLowerCase();
              if (!q) return;
              const hit = flat.find((x) =>
                (x.label + " " + x.sub + " " + x.group)
                  .toLowerCase()
                  .includes(q)
              );
              if (hit) setActive(hit.key);
            }}
          />
        </div>
      )}

      {nav.map((g) => (
        <div className="ta-group" key={g.title}>
          <div className="ta-groupHeader">
            <span>{g.title}</span>
            {!collapsed && g.right}
          </div>

          {g.items.map((it) => {
            const isActive = active === it.key;
            return (
              <div
                key={it.key}
                className={"ta-item " + (isActive ? "ta-itemActive" : "")}
                onClick={() => setActive(it.key)}
                title={`${it.label} — ${it.sub}`}
              >
                <div className="ta-ico" />
                <div className="ta-itemText">
                  <b>{it.label}</b>
                  <span>{it.sub}</span>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </aside>
  );
}
