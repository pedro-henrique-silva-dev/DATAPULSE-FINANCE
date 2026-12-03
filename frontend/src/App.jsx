import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import MainLayout from './layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Monitoramento from './pages/Monitoramento';
import Carteira from './pages/Carteira';
import Historico from './pages/Historico';
import Configuracoes from './pages/Configuracoes';
import Login from './pages/Login';

const NAV_LINKS = [
  { title: 'Dashboard', path: '/' },
  { title: 'Monitoramento', path: '/monitoramento' },
  { title: 'Carteira', path: '/carteira' },
  { title: 'Histórico', path: '/historico' },
  { title: 'Configurações', path: '/configuracoes' },
];

function AuthenticatedShell() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="login-screen">
        <div className="muted">Carregando sessão...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const currentLink = NAV_LINKS.find((l) => l.path === location.pathname);
  const pageTitle = currentLink ? currentLink.title : 'DataPulse Finance';

  return (
    <MainLayout title={pageTitle} links={NAV_LINKS}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/monitoramento" element={<Monitoramento />} />
        <Route path="/carteira" element={<Carteira />} />
        <Route path="/historico" element={<Historico />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MainLayout>
  );
}

const App = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <AuthenticatedShell />
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
