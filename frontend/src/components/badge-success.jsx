import React from "react";

const BadgeSuccess = ({ children, className }) => {
  return <Badge variant="success" className={className}>{children}</Badge>;
};

export default BadgeSuccess;

