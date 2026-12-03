import React from 'react';

const KPICard = ({ value = '0', label = '', subtitle = '', accent = '', className = '' }) => {
  return (
    <div className={`kpi-card ${className}`.trim()}>
      <div className="kpi-label">{label}</div>
      <div className={`kpi-value ${accent}`.trim()}>{value}</div>
      {subtitle && <div className="card-subtitle">{subtitle}</div>}
    </div>
  );
};

export const KPIGrid = ({ children, className = '' }) => (
  <div className={`kpi-grid ${className}`.trim()}>{children}</div>
);

export default KPICard;
