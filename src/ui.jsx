import React from "react";

export function Card({ title, right, children, style }) {
  return (
    <div className="ta-card" style={style}>
      {(title || right) && (
        <div className="ta-cardHeader">
          <div>{title && <div className="ta-cardTitle">{title}</div>}</div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

export function Badge({ children }) {
  return <span className="ta-badge">{children}</span>;
}

export function Btn({ variant, children, ...props }) {
  const cls =
    variant === "primary"
      ? "ta-btn ta-btnPrimary"
      : variant === "good"
      ? "ta-btn ta-btnGood"
      : variant === "bad"
      ? "ta-btn ta-btnBad"
      : "ta-btn";
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}

export function Kbd({ children }) {
  return <span className="ta-kbd">{children}</span>;
}
