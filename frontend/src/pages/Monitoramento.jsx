import React, { useEffect, useState } from "react";
import { Card, DataTable, Badge, Button, Input,Tooltip } from "../components";
import { useDispatch, useSelector } from "react-redux";
import { addAssetToWatchlist, removeAssetFromWatchlist } from "../store/watchlistSlice";
import { selectWatchlist } from "../store/selectors";

const Monitoramento = () => {
  const watchlist = useSelector(selectWatchlist);
  const [newAsset, setNewAsset] = useState({ symbol: "", name: "" });
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    // Em produção, isso viria do backend/Redux
    const mockWatchlist = [
      { symbol: "PETR4.SA", name: "Petróleo Brasileiro", acquiredPrice: 32.50, currentPrice: 34.50, quantity: 100 },
      { symbol: "VALE3.SA", name: "Vale SA", acquiredPrice: 210.00, currentPrice: 215.00, quantity: 50 },
    ];
    setWatchlist(mockWatchlist);
  }, []);

  const addAsset = () => {
    if (!newAsset.symbol.trim()) return;
    const existing = watchlist.find((a) => a.symbol === newAsset.symbol);
    if (existing) {
      // Aumentar quantidade ou atualizar preço
      setWatchlist(
        watchlist.map((a) =>
          a.symbol === newAsset.symbol
            ? { ...a, currentPrice: newAsset.currentPrice || a.currentPrice }
            : a
        )
      );
    } else {
      setWatchlist([
        ...watchlist,
        {
          symbol: newAsset.symbol,
          name: newAsset.name,
          acquiredPrice: newAsset.acquiredPrice || 0,
          currentPrice: newAsset.currentPrice || 0,
          quantity: (newAsset.quantity || 1),
        }
      ]);
    }
    setNewAsset({ symbol: "", name: "", currentPrice: "", quantity: "" });
  };

  const removeAsset = (symbol) => {
    // Dispatch would be: dispatch(removeAssetFromWatchlist(symbol));
    setWatchlist(watchlist.filter((a) => a.symbol !== symbol));
  };

  const compareAssets = () => {
    if (watchlist.length < 2) {
      alert("Selecione pelo menos 2 ativos para comparar");
      return;
    }
    // Lógica de comparação seria redirect para página de comparação
    alert("Funcionalidade de comparação em desenvolvimento");
  };

  return (
    <main className="main-content pb-8">
      <h2 className="mb-4">Monitoramento de Ativos</h2>

      {/* Seção de Adição */}
      <Card>
        <div className="form-group">
          <Input
            placeholder="Símbolo"
            label="Símbolo"
            value={newAsset.symbol}
            onChange={(e) => setNewAsset({ ...newAsset, symbol: e.target.value })}
          />
          <Input
            placeholder="Nome da empresa"
            label="Nome"
            type="text"
            value={newAsset.name}
            onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
          />
          <Input
            placeholder="Preço de aquisição"
            label="Preço Aquisição"
            type="number"
            value={newAsset.acquiredPrice || ""}
            onChange={(e) => setNewAsset({ ...newAsset, acquiredPrice: parseFloat(e.target.value) || 0 })}
          />
          <Input
            placeholder="Quantidade"
            label="Quantidade"
            type="number"
            value={newAsset.quantity || ""}
            onChange={(e) => setNewAsset({ ...newAsset, quantity: parseInt(e.target.value) || 1 })}
          />
          <Button onClick={addAsset} disabled={!newAsset.symbol.trim}>
            Adicionar ao Monitoramento
          </Button>
        </div>
      </Card>

      {/* Seção: Lista de Ativos Monitorados */}
      <Card>
        <h3 className="card-title">Ativos na Watchlist</h3>
        {watchlist.length === 0 ? (
          <p className="text-text-muted mb-4">
            Nenhum ativo na watchlist. Adicione acima para começar.
          </p>
        ) : (
          <DataTable
            headers={["Símbolo", "Nome", "Qtde", "Preço Médio", "Preço Atual", "Var. %", "P/L %", "Ações"]}
            rows={watchlist.map((a) => [
              a.symbol,
              a.name,
              a.quantity,
              a.acquiredPrice.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
              a.currentPrice.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
              `${a.currentPrice > 0 ? ((a.currentPrice - a.acquiredPrice) / a.acquiredPrice) * 100 : 0}%`.padStart(6, " ") || "0,00%",
              `${((a.currentPrice - a.acquiredPrice) / a.acquiredPrice) * 100}%`.padStart(6, " ") || "0,00%",
              <>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => removeAsset(a.symbol)}
                  title="Remover"
                >
                  Remover
                </Button>
                <Button
                  size="sm"
                  variant="info"
                  onClick={() => setEditing(a.symbol)}
                  title="Detalhes"
                >
                  Detalhes
                </Button>
              </>
            ])}
          />
        )}
      </Card>

      {/* Seção: Comparação */}
      <Card>
        <h3 className="card-title">Comparar Ativos</h3>
        <p className="text-sm text-text-muted mb-4">
          Selecione ativos na watchlist acima para comparação detalhada.
        </p>
        <Button onClick={compareAssets} fullWidth>
          Iniciar Comparação
        </Button>
      </Card>

      {/* Modal de Detalhes (simplificado) */}
      {editing && (
        <Card>
          <h3 className="card-title">Detalhes de {editing}</h3>
          <p className="text-text-muted">
            Informações detalhadas do ativo {editing} serão exibidas aqui.
          </p>
          <Button onClick={() => setEditing(null)} fechar</Button>
        </Card>
      )}
    </main>
  );
};

export default Monitoramento;

