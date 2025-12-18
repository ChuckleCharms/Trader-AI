import React from "react";

export default function Table({ columns, rows, rowKey }) {
  return (
    <table className="ta-table">
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} className="ta-th">
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={rowKey ? rowKey(r) : JSON.stringify(r)}>
            {columns.map((c) => (
              <td key={c.key} className="ta-td">
                {typeof c.render === "function" ? c.render(r) : r[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
