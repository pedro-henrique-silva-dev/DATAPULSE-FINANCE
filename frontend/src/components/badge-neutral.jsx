import React from "react";

const BadgeNeutral = ({ children, className }) => {
  return <Badge variant="neutral" className={className}>{children}</Badge>;
};

export default BadgeNeutral;

