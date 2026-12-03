import cron from "node-cron";
import { marketService } from "../services/marketService.js";
import { logger } from "../utils/logger.js";
import { env } from "../config/env.js";

let scheduledTask = null;

export function startSyncJob() {
  if (scheduledTask) {
    logger.warn("Job de sincronização já está em execução.");
    return;
  }

  // Expressão cron: a cada 15 minutos, no fuso de São Paulo
  // */15 * * * * = a cada 15 minutos
  // 0 */15 * * * = no minuto 0, a cada 15 minutos
  scheduledTask = cron.schedule("0 */15 * * *", async () => {
    const timezone = "America/Sao_Paulo";
    logger.info(`[SyncJob] Iniciando sincronização automática às ${new Date().toLocaleString("pt-BR", { timeZone: timezone })}.`);
    try {
      const result = await marketService.processarSincronizacaoCompleta();
      logger.info(`[SyncJob] Sincronização concluída. Status: ${result.status}, Processadas: ${result.processed}/${result.total}`, result);
    } catch (err) {
      logger.error("[SyncJob] Falha na sincronização automática.", { message: err.message });
    }
  }, {
    scheduled: true,
    timezone: "America/Sao_Paulo",
  });

  logger.info(`[SyncJob] Agendado para: a cada 15 minutos (fuso ${timezone})`);
}

export function stopSyncJob() {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
    logger.info("[SyncJob] Job de sincronização parado.");
  }
}

export function triggerManualSync() {
  return marketService.processarSincronizacaoCompleta();
}

