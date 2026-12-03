import React from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

const MainLayout = ({ children, title, links }) => {
  // Adicionar link de Monitoramento se não estiver na lista
  const allLinks = [
    { title: "Dashboard", path: "/", exact: true },
    { title: "Monitoramento", path: "/monitoramento", exact: false },
    { title: "Carteira", path: "/carteira", exact: false },
    { title: "Histórico", path: "/historico", exact: false },
    { title: "Configurações", path: "/configuracoes", exact: false },
  ];

  return (
    <div className="app-shell">
      <Sidebar isOpen={true} onToggle={() => {}} links={allLinks} />
      <main className="main-area">
        <Header title={title} onMenuToggle={() => {}} />
        <section className="page-content">{children}</section>
      </main>
    </div>
  );
};

export default MainLayout;

