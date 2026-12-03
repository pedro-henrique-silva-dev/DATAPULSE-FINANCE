import React from "react";

const Card = ({ title, subtitle, children, className }) => {
  return (
    <div className="card">
      {title && <div className="card-header">
        <div>
          <div className="card-title">{title}</div>
          {subtitle && <div className="card-subtitle">{subtitle}</div>}
        </div>
        <svg className="w-4 h-4 opacity-60 float-end" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 9h-4a2 2 0 00-2 2V5a2 2 0 012-2h4a2 2 0 012 2v2a2 2 0 002 2z" />
        </svg>
      </div>}
      <div className="card-body">{children}</div>
    </div>
  );
};

Card.defaultProps = {
  title: "",
  subtitle: "",
};

export default Card;

