import React from 'react';
import Badge from './badge';

const BadgeInfo = ({ children, className = '' }) => (
  <Badge variant="info" className={className}>
    {children}
  </Badge>
);

export default BadgeInfo;
