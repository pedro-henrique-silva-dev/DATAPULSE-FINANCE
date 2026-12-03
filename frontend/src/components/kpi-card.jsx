import React from "react";

const KPICard = ({ value, label, subtitle, className }) => {
  return (
    <div className="kpi-card">
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
      {subtitle && <div className="kpi-subtitle">{subtitle}</div>}
    </div>
  );
};

KPICard.defaultProps = {
  value: "0",
  label: "",
};

export default KPICard;

