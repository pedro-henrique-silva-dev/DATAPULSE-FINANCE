import React from 'react';
import Badge from './badge';

const BadgeDanger = ({ children, className = '' }) => (
  <Badge variant="danger" className={className}>
    {children}
  </Badge>
);

export default BadgeDanger;
