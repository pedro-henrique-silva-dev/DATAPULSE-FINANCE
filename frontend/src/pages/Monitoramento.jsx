import React, { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Badge, Button, Card, DataTable, Input } from '../components';
import { marketService, watchlistService } from '../services/endpoints';
import { useToast } from '../context/ToastContext';

const formatBRL = (value) =>
  Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatPct = (value) => {
  const num = Number(value || 0);
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

const Monitoramento = () => {
  const toast = useToast();
  const [watchlists, setWatchlists] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [catalog, setCatalog] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState('PETR4.SA');
  const [newListName, setNewListName] = useState('');
  const [detailAsset, setDetailAsset] = useState(null);
  const [history, setHistory] = useState([]);
  const [comparing, setComparing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [listsRes, assetsRes] = await Promise.all([
        watchlistService.list(),
        marketService.assets(),
      ]);
      const lists = Array.isArray(listsRes) ? listsRes : [];
      setWatchlists(lists);
      if (lists.length > 0 && !lists.some((l) => String(l.id) === String(selectedId))) {
        setSelectedId(String(lists[0].id));
      }
      const assets = Array.isArray(assetsRes) ? assetsRes : [];
      setCatalog(assets);
      if (assets.length > 0 && !assets.some((a) => a.symbol === selectedSymbol)) {
        setSelectedSymbol(assets[0].symbol);
      }
    } catch (err) {
      toast.error(err.message || 'Erro ao carregar listas de monitoramento.');
    }
  }, [selectedId, selectedSymbol, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeList = watchlists.find((l) => String(l.id) === String(selectedId)) || null;
  const assets = activeList?.assets || [];

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (newListName.trim().length < 2) {
      toast.error('Informe um nome com pelo menos 2 caracteres.');
      return;
    }
    try {
      const created = await watchlistService.create({ name: newListName.trim() });
      setNewListName('');
      toast.success('Lista de monitoramento criada.');
      await loadData();
      setSelectedId(String(created.id));
    } catch (err) {
      toast.error(err.message || 'Erro ao criar lista.');
    }
  };

  const handleAddAsset = async () => {
    let targetId = selectedId;
    try {
      if (!targetId) {
        const created = await watchlistService.create({ name: 'Minha Watchlist' });
        targetId = String(created.id);
        setSelectedId(targetId);
      }
      await watchlistService.addAsset(targetId, selectedSymbol);
      toast.success(`${selectedSymbol} adicionado ao monitoramento.`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Erro ao adicionar ativo.');
    }
  };

  const handleRemoveAsset = async (symbol) => {
    if (!activeList) return;
    try {
      await watchlistService.removeAsset(activeList.id, symbol);
      toast.info(`${symbol} removido da lista.`);
      if (detailAsset?.symbol === symbol) {
        setDetailAsset(null);
      }
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Erro ao remover ativo.');
    }
  };

  const handleOpenDetails = async (asset) => {
    setDetailAsset(asset);
    try {
      const rows = await marketService.history(asset.symbol);
      setHistory(
        (Array.isArray(rows) ? rows : []).map((r) => ({
          data: new Date(r.quote_at).toLocaleDateString('pt-BR'),
          fechamento: Number(r.close_price || 0),
        }))
      );
    } catch {
      setHistory([]);
    }
  };

  return (
    <div className="stack">
      <Card title="Nova Lista de Monitoramento" subtitle="Organize seus ativos em listas isoladas por usuário">
        <form className="row" onSubmit={handleCreateList}>
          <div className="grow">
            <Input
              id="new-watchlist-name"
              label="Nome da lista"
              placeholder="Ex: Bancos & Energia B3"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
            />
          </div>
          <Button type="submit" style={{ marginBottom: 12 }}>
            Criar Lista
          </Button>
        </form>
      </Card>

      <Card title="Adicionar Ativo à Watchlist" subtitle="Selecione uma lista e um ativo do catálogo B3">
        <div className="row">
          <div className="grow form-group">
            <label className="form-label" htmlFor="watchlist-select">Lista ativa</label>
            <select
              id="watchlist-select"
              className="form-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {watchlists.length === 0 ? (
                <option value="">Criar automaticamente (Minha Watchlist)</option>
              ) : (
                watchlists.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.assets?.length || 0})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grow form-group">
            <label className="form-label" htmlFor="asset-select">Ativo B3</label>
            <select
              id="asset-select"
              className="form-select"
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
            >
              {catalog.map((a) => (
                <option key={a.symbol} value={a.symbol}>
                  {a.symbol} — {a.name}
                </option>
              ))}
            </select>
          </div>

          <Button onClick={handleAddAsset} style={{ marginBottom: 12 }}>
            Adicionar Ativo
          </Button>
        </div>
      </Card>

      <Card
        title={activeList ? `Watchlist: ${activeList.name}` : 'Ativos Monitorados'}
        subtitle="Acompanhamento de cotações e variações"
        actions={
          assets.length >= 2 && (
            <Button variant="secondary" size="sm" onClick={() => setComparing((v) => !v)}>
              {comparing ? 'Ocultar Comparação' : 'Comparar Ativos'}
            </Button>
          )
        }
      >
        <DataTable
          headers={['Símbolo', 'Empresa', 'Preço Atual', 'Variação', 'Volume', 'Ações']}
          rows={assets.map((a) => {
            const variation = Number(a.variation_percent || 0);
            return [
              <strong key="sym" className="mono">{a.symbol}</strong>,
              a.name,
              <span key="price" className="mono">{formatBRL(a.close_price)}</span>,
              <Badge key="var" variant={variation >= 0 ? 'success' : 'danger'}>
                {formatPct(variation)}
              </Badge>,
              <span key="vol" className="mono">{Number(a.volume || 0).toLocaleString('pt-BR')}</span>,
              <div key="actions" className="row">
                <Button size="sm" variant="secondary" onClick={() => handleOpenDetails(a)}>
                  Detalhes
                </Button>
                <Button size="sm" variant="danger" onClick={() => handleRemoveAsset(a.symbol)}>
                  Remover
                </Button>
              </div>,
            ];
          })}
          emptyMessage="Nenhum ativo nesta watchlist ainda. Adicione um ativo acima."
        />
      </Card>

      {comparing && assets.length >= 2 && (
        <Card title="Comparação Rápida" subtitle="Comparativo lado a lado dos ativos da lista">
          <DataTable
            headers={['Ativo', 'Cotação Atual', 'Variação %', 'Situação']}
            rows={[...assets]
              .sort((a, b) => Number(b.variation_percent || 0) - Number(a.variation_percent || 0))
              .map((a) => {
                const v = Number(a.variation_percent || 0);
                return [
                  <strong key="s" className="mono">{a.symbol}</strong>,
                  <span key="c" className="mono">{formatBRL(a.close_price)}</span>,
                  <span key="p" className={v >= 0 ? 'pos mono' : 'neg mono'}>{formatPct(v)}</span>,
                  <Badge key="b" variant={v >= 0 ? 'success' : 'danger'}>
                    {v >= 0 ? 'Alta' : 'Baixa'}
                  </Badge>,
                ];
              })}
          />
        </Card>
      )}

      {detailAsset && (
        <Card
          title={`Detalhes: ${detailAsset.symbol} — ${detailAsset.name}`}
          subtitle={`Cotação atual: ${formatBRL(detailAsset.close_price)} (${formatPct(detailAsset.variation_percent)})`}
          actions={
            <Button size="sm" variant="ghost" onClick={() => setDetailAsset(null)}>
              Fechar
            </Button>
          }
        >
          {history.length > 0 ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="data" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#121a2b',
                      border: '1px solid rgba(148,163,184,0.24)',
                      borderRadius: 8,
                      color: '#f8fafc',
                    }}
                    formatter={(v) => [formatBRL(v), 'Fechamento']}
                  />
                  <Line type="monotone" dataKey="fechamento" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="muted">Sem pontos históricos adicionais para exibir gráfico.</p>
          )}
        </Card>
      )}
    </div>
  );
};

export default Monitoramento;
