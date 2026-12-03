import cron from 'node-cron';
import { marketService } from '../services/marketService.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

let scheduledTask = null;

export function startSyncJob() {
  if (scheduledTask) {
    logger.warn('Job de sincronização já está em execução.');
    return;
  }

  const timezone = 'America/Sao_Paulo';
  const expression = env.syncCronExpression || '*/15 * * * *';

  scheduledTask = cron.schedule(expression, async () => {
    logger.info(`[SyncJob] Iniciando sincronização automática às ${new Date().toLocaleString('pt-BR', { timeZone: timezone })}.`);
    try {
      const result = await marketService.syncPriorityAssets();
      logger.info(`[SyncJob] Sincronização concluída. Status: ${result.status}, processadas: ${result.recordsProcessed}/${result.totalAttempted}`);
    } catch (err) {
      logger.error('[SyncJob] Falha na sincronização automática.', { message: err.message });
    }
  }, { timezone });

  logger.info(`[SyncJob] Agendado para ${expression} (fuso ${timezone}).`);
}

export function stopSyncJob() {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
    logger.info('[SyncJob] Job de sincronização parado.');
  }
}

export function triggerManualSync() {
  return marketService.syncPriorityAssets();
}
