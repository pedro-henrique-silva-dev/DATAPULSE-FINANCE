import React from "react";

const BadgeInfo = ({ children, className }) => {
  return <Badge variant="info" className={className}>{children}</Badge>;
};

export default BadgeInfo;

