import React, { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ChartsGrid,
  DataTable,
  KPICard,
  KPIGrid,
  Skeleton,
} from '../components';
import { marketService, portfolioService, watchlistService } from '../services/endpoints';
import { useToast } from '../context/ToastContext';

const formatBRL = (value) =>
  Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatPct = (value) => {
  const num = Number(value || 0);
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

const Dashboard = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [quotes, setQuotes] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [watchlists, setWatchlists] = useState([]);
  const [portfolioTotal, setPortfolioTotal] = useState(0);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [quotesRes, portfoliosRes, watchlistsRes] = await Promise.all([
        marketService.latestQuotes(),
        portfolioService.list(),
        watchlistService.list(),
      ]);

      setQuotes(Array.isArray(quotesRes) ? quotesRes : []);
      const pList = Array.isArray(portfoliosRes) ? portfoliosRes : [];
      setPortfolios(pList);
      setWatchlists(Array.isArray(watchlistsRes) ? watchlistsRes : []);

      if (pList.length > 0) {
        const detail = await portfolioService.get(pList[0].id);
        setPortfolioTotal(Number(detail?.summary?.totalCurrent || 0));
      } else {
        setPortfolioTotal(0);
      }
    } catch (err) {
      toast.error(err.message || 'Falha ao carregar dados do dashboard.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await marketService.sync();
      if (result.status === 'failed') {
        toast.info('Sincronização concluída sem retorno da API externa (verifique MARKET_API_KEY).');
      } else {
        toast.success(`Cotações atualizadas (${result.recordsProcessed}/${result.totalAttempted}).`);
      }
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Erro ao sincronizar cotações.');
    } finally {
      setSyncing(false);
    }
  };

  const avgVariation =
    quotes.length > 0
      ? quotes.reduce((sum, q) => sum + Number(q.variation_percent || 0), 0) / quotes.length
      : 0;

  const watchedCount = watchlists.reduce((sum, w) => sum + (w.assets?.length || 0), 0);

  const chartData = quotes.map((q) => ({
    symbol: q.symbol.replace('.SA', ''),
    preco: Number(q.close_price || 0),
    variacao: Number(q.variation_percent || 0),
  }));

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="banner" style={{ flex: 1 }}>
          Ambiente demonstrativo B3 — dados educacionais e simulações sem movimentação financeira real.
        </div>
        <Button onClick={handleSync} disabled={syncing}>
          <RefreshCw size={15} />
          <span>{syncing ? 'Sincronizando...' : 'Sincronizar Cotações'}</span>
        </Button>
      </div>

      {loading ? (
        <KPIGrid>
          <Skeleton className="kpi-card" />
          <Skeleton className="kpi-card" />
          <Skeleton className="kpi-card" />
          <Skeleton className="kpi-card" />
        </KPIGrid>
      ) : (
        <KPIGrid>
          <KPICard
            label="Patrimônio Simulado"
            value={formatBRL(portfolioTotal)}
            subtitle={`${portfolios.length} carteira(s) ativa(s)`}
          />
          <KPICard
            label="Ativos no Catálogo"
            value={String(quotes.length)}
            subtitle="Cotações B3 monitoradas"
          />
          <KPICard
            label="Variação Média (Dia)"
            value={formatPct(avgVariation)}
            accent={avgVariation >= 0 ? 'pos' : 'neg'}
            subtitle="Média entre ativos ativos"
          />
          <KPICard
            label="Itens em Watchlists"
            value={String(watchedCount)}
            subtitle={`${watchlists.length} lista(s) criada(s)`}
          />
        </KPIGrid>
      )}

      <ChartsGrid>
        <Card title="Preço Atual dos Ativos (BRL)" subtitle="Último fechamento registrado">
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="symbol" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121a2b',
                    border: '1px solid rgba(148,163,184,0.24)',
                    borderRadius: 8,
                    color: '#f8fafc',
                  }}
                  formatter={(v) => [formatBRL(v), 'Preço']}
                />
                <Bar dataKey="preco" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Variação Percentual (%)" subtitle="Desempenho diário por ativo">
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="symbol" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121a2b',
                    border: '1px solid rgba(148,163,184,0.24)',
                    borderRadius: 8,
                    color: '#f8fafc',
                  }}
                  formatter={(v) => [formatPct(v), 'Variação']}
                />
                <Bar dataKey="variacao" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.symbol}
                      fill={entry.variacao >= 0 ? '#10b981' : '#f87171'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </ChartsGrid>

      <Card title="Cotações Recentes (B3)" subtitle="Fonte: catálogo local e provedor Twelve Data">
        <DataTable
          headers={['Símbolo', 'Empresa', 'Fechamento', 'Variação', 'Volume', 'Fonte']}
          rows={quotes.map((q) => {
            const variation = Number(q.variation_percent || 0);
            return [
              <strong key="s" className="mono">{q.symbol}</strong>,
              q.name,
              <span key="p" className="mono">{formatBRL(q.close_price)}</span>,
              <Badge key="v" variant={variation >= 0 ? 'success' : 'danger'}>
                {formatPct(variation)}
              </Badge>,
              <span key="vol" className="mono">
                {Number(q.volume || 0).toLocaleString('pt-BR')}
              </span>,
              <Badge key="src" variant="neutral">{q.source || 'demo'}</Badge>,
            ];
          })}
          emptyMessage="Nenhuma cotação disponível."
        />
      </Card>
    </div>
  );
};

export default Dashboard;
