import React from "react";

const BadgeDanger = ({ children, className }) => {
  return <Badge variant="danger" className={className}>{children}</Badge>;
};

export default BadgeDanger;

