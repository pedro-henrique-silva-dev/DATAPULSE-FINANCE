import React, { useEffect, useState } from "react";
import { Card, KPIGrid, ChartsGrid, Badge, Button, Input } from "../components";
import { useDispatch, useSelector } from "react-redux";
import { selectPortfolios, selectPortfolioById } from "../store/selectors";

const Carteira = () => {
  const [portfolioId, setPortfolioId] = useState("");
  const [portfolios, setPortfolios] = useState([]);
  const [carteira, setCarteira] = useState({
    name: "Minha Carteira",
    assets: [],
  });
  const [showNewPortfolio, setShowNewPortfolio] = useState(false);
  const [newPortfolioName, setNewPortfolioName] = useState("");

  const dispatch = useDispatch();

  useEffect(() => {
    // Carregar portfólios do store
    // Em produção, viria do backend via API
    const mockPortfolios = [
      { id: "1", name: "Minha Carteira", userId: "user-1" },
      { id: "2", name: "Teste", userId: "user-1" },
    ];
    setPortfolios(mockPortfolios);
    
    if (portfolioId === "" && mockPortfolios.length > 0) {
      setPortfolioId(mockPortfolios[0].id);
    }
  }, []);

  const carregarPortfolio = async (id) => {
    setPortfolioId(id);
    // Em produção: const portfolio = await fetch(`/api/portfolios/${id}`).then(r => r.json());
    // Aqui usamos mock data
    const mockAssets = [
      { symbol: "PETR4.SA", quantity: 100, purchasePrice: 32.50, currentPrice: 34.50 },
      { symbol: "VALE3.SA", quantity: 50, purchasePrice: 210.00, currentPrice: 215.00 },
    ];
    setCarteira({
      name: "Minha Carteira",
      assets: mockAssets,
    });
  };

  const handleNovaPortfolio = () => {
    setShowNewPortfolio(true);
  };

  const confirmarNovaPortfolio = () => {
    setPortfolios([...portfolios, { id: Date.now().toString(), name: newPortfolioName, userId: "user-1" }]);
    setNewPortfolioName("");
    setShowNewPortfolio(false);
  };

  const excluirPortfolio = (id) => {
    setPortfolios(portfolios.filter((p) => p.id !== id));
    if (portfolioId === id) setPortfolioId("");
  };

  const adicionarAtivo = () => {
    if (!carteira.assets.some((a) => a.symbol)) {
      alert("Por favor, insira pelo menos um ativo");
      return;
    }
    alert("Ativo adicionado à carteira (simulação)");
  };

  return (
    <main className="main-content pb-8">
      <h2 className="mb-4">Carteira Virtual</h2>
      
      {/* Seção: Novo Portfólio */}
      {showNewPortfolio ? (
        <Card>
          <h3 className="card-title">Novo Portfólio</h3>
          <div className="form-group">
            <Input
              placeholder="Nome do portfólio"
              label="Nome"
              value={newPortfolioName}
              onChange={(e) => setNewPortfolioName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <Button variant="primary" onClick={confirmarNovaPortfolio}>
              Criar Portfólio
            </Button>
            <Button variant="secondary" onClick={() => setShowNewPortfolio(false)}>
              Cancelar
            </Button>
          </div>
        </Card>
      ) : (
        <Button onClick={handleNovaPortfolio}>+ Novo Portfólio</Button>
      )}

      {/* Seção: Seleção de Portfólio */}
      <Card>
        <h3 className="card-title">Meus Portfólios</h3>
        <DataTable
          headers={["Portfólio", "Ações"]}
          rows={portfolios.map((p) => [p.name, <Button size="sm" variant="link" onClick={() => carregarPortfolio(p.id)}>Carregar</Button>])}
        />
      </Card>

      {/* Seção: Carteira Ativa */}
      {portfolioId && (
        <Card>
          <h3 className="card-title">Carteira: {carteira.name}</h3>
          
          <KPIGrid
            data={{
              totalInvestido: 0, // será calculado
              totalAtual: 0,
              ganhoPrejuizo: 0,
              percentual: 0,
            }}
          />
          
          <ChartsGrid>
            {/* Gráficos de alocação */}
          </ChartsGrid>
          
          <DataTable
            headers={["Ativo", "Qtde", "Preço Médio", "Preço Atual", "Total", "G/L %", "Ações"]}
            rows={carteira.assets.map((a) => [
              a.symbol,
              a.quantity,
              a.purchasePrice.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
              a.currentPrice.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
              (a.quantity * a.currentPrice).toFixed(2),
              `${((a.currentPrice - a.purchasePrice) / a.purchasePrice) * 100}%`.padStart(6, " ") || "0,00%",
              <>
                <Button size="sm" variant="danger" onClick={() => excluirAtivo(a.symbol)}>
                  Remover
                </Button>
                <Button size="sm" variant="info" onClick={() => alert("Detalhes do " + a.symbol)}>
                  Detalhes
                </Button>
              ]
            ))}
          />
          
          <Card>
            <h4 className="card-title">Resumo Simulado</h4>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-value">R$ 0.00</div>
                <div className="kpi-label">Total Investido</div>
              </div>
              <div className="kpi-card" style={{ borderColor: "#10B981" }}>
                <div className="kpi-value">R$ 0.00</div>
                <div className="kpi-label">Valor Atual</div>
              </div>
              <div className="kpi-card" style={{ borderColor: "#EF4444" }}>
                <div className="kpi-value">R$ 0.00</div>
                <div className="kpi-label">Ganho/Prejuízo</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-value">0,00%</div>
                <div className="kpi-label">Var. Hipotética</div>
              </div>
            </div>
          </Card>
        </Card>
      )}

      {/* Seção: Adicionar Ativo */}
      {portfolioId && (
        <Card>
          <h3 className="card-title">Adicionar Ativo</h3>
          <div className="form-group">
            <Input placeholder="Símbolo" label="Símbolo" value={carteira.symbol || ""} onChange={(e) => setCarteira({ ...carteira, symbol: e.target.value })} />
            <Input placeholder="Quantidade" label="Quantidade" type="number" value={carteira.assets.length > 0 ? carteira.assets[carteira.assets.length - 1].quantity || 1 : 1} onChange={(e) => setCarteira({ ...carteira, assets: [...carteira.assets, { symbol: carteira.symbol, quantity: parseInt(e.target.value) } })} } />
            <Input placeholder="Preço de compra" label="Preço Hipotético" type="number" value={carteira.assets.length > 0 ? carteira.assets[carteira.assets.length - 1].purchasePrice || 0 : 0} onChange={(e) => setCarteira({ ...carteira, assets: [...carteira.assets, { symbol: carteira.symbol, purchasePrice: parseFloat(e.target.value) } })} } />
          </div>
          <Button onClick={adicionarAtivo} disabled={!carteira.symbol}>
            Adicionar à Carteira
          </Button>
        </Card>
      )}
    </main>
  );
};

export default Carteira;

