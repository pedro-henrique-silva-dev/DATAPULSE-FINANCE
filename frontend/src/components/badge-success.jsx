import React from 'react';
import Badge from './badge';

const BadgeSuccess = ({ children, className = '' }) => (
  <Badge variant="success" className={className}>
    {children}
  </Badge>
);

export default BadgeSuccess;
