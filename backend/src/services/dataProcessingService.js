import { assetRepository } from "../repositories/index.js";
import { assetQuoteRepository } from "../repositories/index.js";
import { syncHistoryRepository } from "../repositories/index.js";
import { marketService } from "./marketService.js";
import { notFound, badRequest } from "../utils/AppError.js";
import { logger } from "./logger.js";

export const dataProcessingService = {
  normalizeQuoteData(rawData, symbol) {
    if (!rawData || rawData.code) {
      throw badRequest(`Dados inválidos recebidos da API para ${symbol}: ${rawData?.message || "Erro desconhecido"}`;
    }
    return {
      symbol,
      open_price: parseFloat(rawData.open),
      high_price: parseFloat(rawData.high),
      low_price: parseFloat(rawData.low),
      close_price: parseFloat(rawData.close),
      variation_percent: parseFloat(rawData.percent_change) || 0,
      volume: parseInt(rawData.volume, 10) || 0,
      quote_at: new Date(rawData.close_time || rawData.timestamp || Date.now()),
      source: rawData.source || "twelve_data",
    };
  },
};

