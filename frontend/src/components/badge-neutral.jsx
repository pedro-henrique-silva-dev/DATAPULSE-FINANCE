import React from 'react';
import Badge from './badge';

const BadgeNeutral = ({ children, className = '' }) => (
  <Badge variant="neutral" className={className}>
    {children}
  </Badge>
);

export default BadgeNeutral;
