import React, { useEffect, useState } from "react";
import { Card, KPICard, ChartsGrid, KPIGrid } from "../components";

const Dashboard = () => {
  const [assets, setAssets] = useState([]);
  const [kpiData, setKPIData] = useState({
    totalValue: 0,
    dailyChange: 0,
    assetsCount: 0,
    variation: 0,
  });

  useEffect(() => {
    // Mock data - em produção viria do backend
    const mockAssets = [
      { symbol: "PETR4.SA", name: "Petróleo Brasileiro", price: 34.50, variation: 0.88, volume: 15000000 },
      { symbol: "VALE3.SA", name: "Vale SA", price: 215.00, variation: -1.20, volume: 8000000 },
      { symbol: "ITUB4.SA", name: "Itau Unibanco", price: 31.20, variation: 0.50, volume: 12000000 },
      { symbol: "BBAS3.SA", name: "Banco do Brasil", price: 32.80, variation: -0.30, volume: 10000000 },
    ];
    setAssets(mockAssets);
    
    setKPIData({
      totalValue: 15000,
      dailyChange: 0.45,
      assetsCount: 4,
      variation: 1.20,
    });
  }, []);

  return (
    <main className="main-content">
      <KPIGrid data={kpiData} />
      <ChartsGrid>
        {/* Gráficos serão adicionados aqui */}
      </ChartsGrid>
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-text-primary mb-4">Ativos Monitorados</h2>
        <DataTable assets={assets} />
      </div>
    </main>
  );
};

export default Dashboard;

