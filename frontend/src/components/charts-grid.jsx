import React from 'react';

const ChartsGrid = ({ children, className = '' }) => {
  return <div className={`charts-grid ${className}`.trim()}>{children}</div>;
};

export default ChartsGrid;
