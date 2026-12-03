import React, { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Badge,
  Button,
  Card,
  ChartsGrid,
  DataTable,
  Input,
  KPICard,
  KPIGrid,
} from '../components';
import { marketService, portfolioService } from '../services/endpoints';
import { useToast } from '../context/ToastContext';

const COLORS = ['#10b981', '#8b5cf6', '#38bdf8', '#f59e0b', '#f87171'];

const formatBRL = (value) =>
  Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatPct = (value) => {
  const num = Number(value || 0);
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

const Carteira = () => {
  const toast = useToast();
  const [portfolios, setPortfolios] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [activePortfolio, setActivePortfolio] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [newName, setNewName] = useState('');
  const [allocation, setAllocation] = useState({
    assetSymbol: 'PETR4.SA',
    quantity: '100',
    purchasePrice: '34.50',
  });

  const loadPortfolioDetail = useCallback(async (id) => {
    if (!id) {
      setActivePortfolio(null);
      return;
    }
    try {
      const detail = await portfolioService.get(id);
      setActivePortfolio(detail);
    } catch (err) {
      toast.error(err.message || 'Erro ao carregar carteira.');
    }
  }, [toast]);

  const loadInitial = useCallback(async () => {
    try {
      const [pList, assetsList] = await Promise.all([
        portfolioService.list(),
        marketService.assets(),
      ]);
      const list = Array.isArray(pList) ? pList : [];
      setPortfolios(list);
      const assets = Array.isArray(assetsList) ? assetsList : [];
      setCatalog(assets);
      if (assets.length > 0) {
        setAllocation((prev) => ({
          ...prev,
          assetSymbol: assets.some((a) => a.symbol === prev.assetSymbol)
            ? prev.assetSymbol
            : assets[0].symbol,
        }));
      }
      if (list.length > 0) {
        const nextId = selectedId && list.some((p) => String(p.id) === String(selectedId))
          ? selectedId
          : String(list[0].id);
        setSelectedId(nextId);
        await loadPortfolioDetail(nextId);
      } else {
        setActivePortfolio(null);
      }
    } catch (err) {
      toast.error(err.message || 'Erro ao carregar carteiras.');
    }
  }, [loadPortfolioDetail, selectedId, toast]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const handleCreatePortfolio = async (e) => {
    e.preventDefault();
    if (newName.trim().length < 2) {
      toast.error('Informe um nome com pelo menos 2 caracteres.');
      return;
    }
    try {
      const created = await portfolioService.create({ name: newName.trim() });
      setNewName('');
      toast.success('Carteira simulada criada.');
      setSelectedId(String(created.id));
      await loadInitial();
    } catch (err) {
      toast.error(err.message || 'Erro ao criar carteira.');
    }
  };

  const handleAddAsset = async (e) => {
    e.preventDefault();
    try {
      let targetId = selectedId;
      if (!targetId) {
        const created = await portfolioService.create({ name: 'Carteira Virtual' });
        targetId = String(created.id);
        setSelectedId(targetId);
      }

      const updated = await portfolioService.addAsset(targetId, {
        assetSymbol: allocation.assetSymbol,
        quantity: Number(allocation.quantity),
        purchasePrice: Number(allocation.purchasePrice),
      });
      setActivePortfolio(updated);
      toast.success(`${allocation.assetSymbol} adicionado à simulação.`);
      await loadInitial();
    } catch (err) {
      toast.error(err.message || 'Erro ao alocar ativo.');
    }
  };

  const handleRemoveAsset = async (symbol) => {
    if (!activePortfolio) return;
    try {
      const updated = await portfolioService.removeAsset(activePortfolio.id, symbol);
      setActivePortfolio(updated);
      toast.info(`${symbol} removido da carteira.`);
    } catch (err) {
      toast.error(err.message || 'Erro ao remover ativo.');
    }
  };

  const summary = activePortfolio?.summary || {
    totalInvested: 0,
    totalCurrent: 0,
    totalGainLoss: 0,
    totalGainLossPercent: 0,
    assetCount: 0,
  };

  const assets = activePortfolio?.assets || [];

  const pieData = assets.map((a) => ({
    name: a.symbol.replace('.SA', ''),
    value: Number(a.currentValue || 0),
  }));

  const barData = assets.map((a) => ({
    name: a.symbol.replace('.SA', ''),
    investido: Number(a.investedValue || 0),
    atual: Number(a.currentValue || 0),
  }));

  return (
    <div className="stack">
      <div className="banner">
        Simulação educacional de carteira virtual — valores hipotéticos sem negociação real.
      </div>

      <Card title="Gerenciar Carteiras Simuladas">
        <div className="row">
          <div className="grow form-group">
            <label className="form-label" htmlFor="portfolio-select">Carteira ativa</label>
            <select
              id="portfolio-select"
              className="form-select"
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                loadPortfolioDetail(e.target.value);
              }}
            >
              {portfolios.length === 0 ? (
                <option value="">Nenhuma carteira — crie abaixo</option>
              ) : (
                portfolios.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <form className="row grow" onSubmit={handleCreatePortfolio}>
            <div className="grow">
              <Input
                id="new-portfolio-name"
                label="Nova carteira"
                placeholder="Ex: Simulação Dividendos"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <Button type="submit" style={{ marginBottom: 12 }}>
              Criar Carteira
            </Button>
          </form>
        </div>
      </Card>

      <KPIGrid>
        <KPICard
          label="Total Investido (Simulado)"
          value={formatBRL(summary.totalInvested)}
          subtitle={`${summary.assetCount} ativo(s)`}
        />
        <KPICard
          label="Valor Atual (Simulado)"
          value={formatBRL(summary.totalCurrent)}
          subtitle="Baseado na última cotação"
        />
        <KPICard
          label="Ganho / Prejuízo Hipotético"
          value={formatBRL(summary.totalGainLoss)}
          accent={summary.totalGainLoss >= 0 ? 'pos' : 'neg'}
          subtitle="Resultado não realizado"
        />
        <KPICard
          label="Rentabilidade Simulada"
          value={formatPct(summary.totalGainLossPercent)}
          accent={summary.totalGainLossPercent >= 0 ? 'pos' : 'neg'}
          subtitle="Variação sobre o aporte"
        />
      </KPIGrid>

      {assets.length > 0 && (
        <ChartsGrid>
          <Card title="Investido vs. Valor Atual (BRL)">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#121a2b',
                      border: '1px solid rgba(148,163,184,0.24)',
                      borderRadius: 8,
                      color: '#f8fafc',
                    }}
                    formatter={(v) => formatBRL(v)}
                  />
                  <Bar dataKey="investido" name="Investido" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="atual" name="Atual" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Alocação por Ativo">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={95} label>
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#121a2b',
                      border: '1px solid rgba(148,163,184,0.24)',
                      borderRadius: 8,
                      color: '#f8fafc',
                    }}
                    formatter={(v) => formatBRL(v)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </ChartsGrid>
      )}

      <Card title="Adicionar Ativo à Simulação">
        <form className="row" onSubmit={handleAddAsset}>
          <div className="grow form-group">
            <label className="form-label" htmlFor="alloc-symbol">Ativo</label>
            <select
              id="alloc-symbol"
              className="form-select"
              value={allocation.assetSymbol}
              onChange={(e) => setAllocation({ ...allocation, assetSymbol: e.target.value })}
            >
              {catalog.map((a) => (
                <option key={a.symbol} value={a.symbol}>
                  {a.symbol} — {a.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grow">
            <Input
              id="alloc-qty"
              label="Quantidade"
              type="number"
              min="0.0001"
              step="any"
              value={allocation.quantity}
              onChange={(e) => setAllocation({ ...allocation, quantity: e.target.value })}
              required
            />
          </div>
          <div className="grow">
            <Input
              id="alloc-price"
              label="Preço de Compra Hipotético (BRL)"
              type="number"
              min="0"
              step="0.01"
              value={allocation.purchasePrice}
              onChange={(e) => setAllocation({ ...allocation, purchasePrice: e.target.value })}
              required
            />
          </div>
          <Button type="submit" style={{ marginBottom: 12 }}>
            Adicionar à Carteira
          </Button>
        </form>
      </Card>

      <Card
        title={activePortfolio ? `Posições Simuladas — ${activePortfolio.name}` : 'Posições Simuladas'}
        subtitle="Cálculo automático de ganho/perda hipotética"
      >
        <DataTable
          headers={['Ativo', 'Qtde', 'Preço Compra', 'Cotação Atual', 'Total Atual', 'Resultado', 'Ações']}
          rows={assets.map((a) => [
            <strong key="sym" className="mono">{a.symbol}</strong>,
            <span key="q" className="mono">{Number(a.quantity)}</span>,
            <span key="pp" className="mono">{formatBRL(a.purchase_price)}</span>,
            <span key="cp" className="mono">{formatBRL(a.currentPrice)}</span>,
            <span key="cv" className="mono">{formatBRL(a.currentValue)}</span>,
            <Badge key="gl" variant={a.gainLoss >= 0 ? 'success' : 'danger'}>
              {formatBRL(a.gainLoss)} ({formatPct(a.gainLossPercent)})
            </Badge>,
            <Button key="rm" size="sm" variant="danger" onClick={() => handleRemoveAsset(a.symbol)}>
              Remover
            </Button>,
          ])}
          emptyMessage="Nenhum ativo alocado nesta carteira simulada."
        />
      </Card>
    </div>
  );
};

export default Carteira;
