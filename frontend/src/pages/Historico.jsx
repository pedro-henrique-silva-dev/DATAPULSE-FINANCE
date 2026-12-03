import React from "react";
import { Card, DataTable } from "../components";

const Historico = () => {
  const mockHistory = [
    { data: "03/12/2026", provedor: "Twelve Data", registros: 5, status: "Sucesso" },
    { data: "02/12/2026", provedor: "Twelve Data", registros: 5, status: "Sucesso" },
    { data: "01/12/2026", provedor: "Twelve Data", registros: 5, status: "Falha" },
  ];

  return (
    <main className="main-content">
      <h2 className="mb-4">Histórico de Sincronizações</h2>
      <Card>
        <DataTable
          headers={["Data", "Provedor", "Registros", "Status"]}
          rows={mockHistory.map((h) => [h.data, h.provedor, h.registros, <span className="badge-badge">{h.status}</span>)]}
        />
      </Card>
    </main>
  );
};

export default Historico;

