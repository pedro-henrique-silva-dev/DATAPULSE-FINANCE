import React from "react";

const Header = ({ title, onMenuToggle }) => {
  return (
    <header className="topbar">
      <button
        className="btn btn-ghost btn-sm"
        onClick={onMenuToggle}
        aria-label="Abrir menu"
      >
        <span></span>
      </button>
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-400">
          {new Date().toLocaleDateString("pt-BR")}
        </span>
      </div>
    </header>
  );
};

export default Header;

