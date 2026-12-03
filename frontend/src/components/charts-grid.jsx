import React from "react";

const ChartsGrid = ({ children, className }) => {
  return (
    <div className="charts-grid {className || ""}">
      {children}
    </div>
  );
};

ChartsGrid.defaultProps = {
  className: "",
};

export default ChartsGrid;

