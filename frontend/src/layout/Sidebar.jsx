import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Eye, Briefcase, History, Settings } from 'lucide-react';

const ICON_MAP = {
  '/': LayoutDashboard,
  '/monitoramento': Eye,
  '/carteira': Briefcase,
  '/historico': History,
  '/configuracoes': Settings,
};

const Sidebar = ({ isOpen, onClose, links = [] }) => {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`.trim()}>
      <div className="sidebar-brand">
        <div className="brand-mark">DP</div>
        <div>
          <div className="brand-title">DataPulse</div>
          <div className="brand-sub">Finance Platform</div>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Navegação principal">
        {links.map((link) => {
          const Icon = ICON_MAP[link.path] || LayoutDashboard;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`.trim()}
              onClick={onClose}
            >
              <Icon size={17} />
              <span>{link.title}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div>Plataforma demonstrativa</div>
        <div>Sem operações financeiras reais</div>
      </div>
    </aside>
  );
};

export default Sidebar;
