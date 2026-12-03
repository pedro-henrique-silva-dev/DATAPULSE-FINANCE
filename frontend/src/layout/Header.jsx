import React from 'react';
import { Menu, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components';

const Header = ({ title, onMenuToggle }) => {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div className="row" style={{ alignItems: 'center' }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm menu-btn"
          onClick={onMenuToggle}
          aria-label="Abrir menu"
        >
          <Menu size={18} />
        </button>
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="row" style={{ alignItems: 'center' }}>
        {user && (
          <>
            <span className="muted">{user.name}</span>
            <Badge variant="info">{user.role}</Badge>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={logout}
              title="Sair"
            >
              <LogOut size={15} />
              <span>Sair</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
