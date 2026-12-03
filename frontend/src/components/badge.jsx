import React from "react";

const Badge = ({ children, variant = "neutral", className }) => {
  const variants = {
    success: "badge-success",
    info: "badge-info",
    danger: "badge-danger",
    neutral: "badge-neutral",
  };

  return (
    <span className={`badge ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

Badge.defaultProps = {
  variant: "neutral",
};

export default Badge;

