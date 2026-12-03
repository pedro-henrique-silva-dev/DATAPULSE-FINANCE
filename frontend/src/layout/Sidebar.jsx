import React from "react";

const Sidebar = ({ isOpen, onToggle, links }) => {
  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark"></div>
        <div>
          <div className="brand-title">DataPulse</div>
          <div className="brand-sub">Finance Platform</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {links.map((link, index) => (
          <a
            key={index}
            href="#"
            className={`nav-link ${link.active ? "active" : ""}`}
            onClick={() => onToggle()}
          >
            <span></span>
            <span>{link.title}</span>
          </a>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span>DataPulse Finance</span>
      </div>
    </nav>
  );
};

export default Sidebar;

