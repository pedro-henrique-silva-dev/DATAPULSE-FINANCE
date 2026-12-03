import React from "react";

const Skeleton = ({ className }) => {
  return (
    <div className={`skeleton ${className || ""}`} />
  );
};

Skeleton.defaultProps = {
  className: "",
};

export default Skeleton;

