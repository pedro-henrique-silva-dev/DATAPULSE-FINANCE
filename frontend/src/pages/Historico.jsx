import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Badge, Button, Card, DataTable } from '../components';
import { marketService } from '../services/endpoints';
import { useToast } from '../context/ToastContext';

const STATUS_BADGE = {
  success: 'success',
  partial: 'info',
  failed: 'danger',
  pending: 'neutral',
};

const Historico = () => {
  const toast = useToast();
  const [history, setHistory] = useState([]);
  const [syncing, setSyncing] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const rows = await marketService.syncHistory();
      setHistory(Array.isArray(rows) ? rows : []);
    } catch (err) {
      toast.error(err.message || 'Erro ao carregar histórico de sincronizações.');
    }
  }, [toast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      const result = await marketService.sync();
      toast.info(`Sincronização executada (${result.status}).`);
      await loadHistory();
    } catch (err) {
      toast.error(err.message || 'Erro ao disparar sincronização.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="stack">
      <Card
        title="Histórico de Sincronizações"
        subtitle="Execuções automáticas (cron 15 min) e manuais com o provedor financeiro"
        actions={
          <Button size="sm" onClick={handleManualSync} disabled={syncing}>
            <RefreshCw size={14} />
            <span>{syncing ? 'Executando...' : 'Executar Agora'}</span>
          </Button>
        }
      >
        <DataTable
          headers={['Início', 'Provedor', 'Registros', 'Status', 'Observação']}
          rows={history.map((item) => [
            new Date(item.started_at).toLocaleString('pt-BR'),
            item.provider,
            <span key="rec" className="mono">{item.records_processed}</span>,
            <Badge key="st" variant={STATUS_BADGE[item.status] || 'neutral'}>
              {item.status}
            </Badge>,
            item.error_message || 'Concluída sem falhas',
          ])}
          emptyMessage="Nenhuma sincronização registrada ainda."
        />
      </Card>
    </div>
  );
};

export default Historico;
