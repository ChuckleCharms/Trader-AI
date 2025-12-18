import React, { useEffect, useMemo, useState } from "react";

export default function CommandPalette({ open, onClose, actions }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return actions || [];
    return (actions || []).filter((a) =>
      (a.label + " " + (a.hint || "")).toLowerCase().includes(s)
    );
  }, [actions, q]);

  useEffect(() => {
    if (!open) return;
    setQ("");
    setIdx(0);

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setIdx((i) => Math.min(i + 1, filtered.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setIdx((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const hit = filtered[idx];
        if (hit) {
          hit.run();
          onClose();
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, idx, onClose]);

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.55)",
        display: "grid",
        placeItems: "center",
        zIndex: 100,
      }}
      onMouseDown={onClose}
    >
      <div
        className="ta-card"
        style={{ width: "min(880px, 92vw)", padding: 14 }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="ta-cardHead">
          <div className="ta-cardTitle">Command Palette</div>
          <div className="ta-muted" style={{ fontFamily: "var(--mono)" }}>
            Esc close • ↑↓ navigate • Enter run
          </div>
        </div>

        <input
          className="ta-input"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setIdx(0);
          }}
          placeholder="Type to search: pages, actions, symbols…"
          autoFocus
          style={{ width: "100%" }}
        />

        <div
          style={{
            marginTop: 12,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            maxHeight: 420,
            overflow: "auto",
          }}
        >
          {filtered.map((a, i) => (
            <div
              key={a.id}
              className={"ta-item " + (i === idx ? "ta-itemActive" : "")}
              onMouseEnter={() => setIdx(i)}
              onClick={() => {
                a.run();
                onClose();
              }}
              style={{ borderRadius: 12 }}
            >
              <div className="ta-ico" />
              <div className="ta-itemText" style={{ display: "flex" }}>
                <b>{a.label}</b>
                <span>{a.hint}</span>
              </div>
              <div style={{ marginLeft: "auto" }} className="ta-muted">
                {a.kbd || ""}
              </div>
            </div>
          ))}

          {!filtered.length && (
            <div className="ta-muted" style={{ padding: 10 }}>
              No results.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
