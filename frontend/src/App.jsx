<import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import Dashboard from "../pages/Dashboard";
import Monitoramento from "../pages/Monitoramento";
import Carteira from "../pages/Carteira";
import Historico from "../pages/Historico";
import Configuracoes from "../pages/Configuracoes";
import "./styles/global.css";

const App = () => {
  const links = [
    { title: "Dashboard", path: "/", active: true },
    { title: "Monitoramento", path: "/monitoramento", active: false },
    { title: "Carteira", path: "/carteira", active: false },
    { title: "Histórico", path: "/historico", active: false },
    { title: "Configurações", path: "/configuracoes", active: false },
  ];

  return (
    <Router>
      <MainLayout title="DataPulse Finance" links={links}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/monitoramento" element={<Monitoramento />} />
          <Route path="/carteira" element={<Carteira />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
        </Routes>
      </MainLayout>
    </Router>
  );
};

export default App;

