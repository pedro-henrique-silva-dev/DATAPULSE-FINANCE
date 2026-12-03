import React from "react";

const DataTable = ({ headers, rows, className }) => {
  return (
    <div className="table-wrapper">
      <table className="data-table {className || ""}">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

DataTable.defaultProps = {
  headers: [],
  rows: [],
};

export default DataTable;

