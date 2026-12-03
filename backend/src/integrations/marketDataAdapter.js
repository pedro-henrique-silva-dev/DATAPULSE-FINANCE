import axios from 'axios';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

/**
 * Interface de abstração para provedores de dados financeiros.
 * Permite substituir o provedor (Twelve Data, Alpha Vantage, etc.)
 * sem alterar as regras de negócio.
 */
class MarketDataAdapter {
  constructor() {
    this.client = axios.create({
      baseURL: env.marketApiBaseUrl,
      timeout: 15000,
      headers: {
        'Accept': 'application/json',
      },
    });
  }

  /**
   * Consulta cotação atual de um ativo.
   * @param {string} symbol - Símbolo do ativo (ex: PETR4.SA)
   * @returns {Promise<Object>}
   */
  async getQuote(symbol) {
    throw new Error('Método getQuote deve ser implementado pela classe concreta');
  }

  /**
   * Consulta série temporal de um ativo.
   * @param {string} symbol - Símbolo do ativo
   * @param {string} interval - Intervalo (1day, 1h, etc.)
   * @param {string} outputsize - Quantidade de pontos
   * @returns {Promise<Array>}
   */
  async getTimeSeries(symbol, interval = '1day', outputsize = 30) {
    throw new Error('Método getTimeSeries deve ser implementado pela classe concreta');
  }

  /**
   * Verifica status do mercado/provedor.
   * @returns {Promise<Object>}
   */
  async getMarketStatus() {
    throw new Error('Método getMarketStatus deve ser implementado pela classe concreta');
  }
}

/**
 * Implementação concreta para Twelve Data.
 */
export class TwelveDataAdapter extends MarketDataAdapter {
  constructor() {
    super();
    this.apiKey = env.marketApiKey;
  }

  async getQuote(symbol) {
    try {
      const response = await this.client.get('/quote', {
        params: { symbol, apikey: this.apiKey },
      });
      const data = response.data;

      if (!data || data.code) {
        throw new Error(data.message || `Erro ao consultar cotação para ${symbol}`);
      }

      return {
        symbol: data.symbol,
        name: data.name,
        exchange: data.exchange,
        price: parseFloat(data.close) || parseFloat(data.price),
        open: parseFloat(data.open),
        high: parseFloat(data.high),
        low: parseFloat(data.low),
        close: parseFloat(data.close),
        variationPercent: parseFloat(data.percent_change) || 0,
        volume: parseInt(data.volume, 10) || 0,
        quoteAt: new Date(data.close_time || data.timestamp || Date.now()),
        source: 'twelve_data',
        isRealTime: false, // Twelve Data free plano pode ter atraso
      };
    } catch (err) {
      logger.error(`Twelve Data getQuote falhou para ${symbol}`, {
        message: err.message,
        symbol,
      });
      throw err;
    }
  }

  async getTimeSeries(symbol, interval = '1day', outputsize = 30) {
    try {
      const response = await this.client.get('/time_series', {
        params: {
          symbol,
          interval,
          outputsize,
          apikey: this.apiKey,
        },
      });
      const data = response.data;

      if (!data || data.code) {
        throw new Error(data.message || `Erro ao consultar histórico para ${symbol}`);
      }

      const values = data.values || [];
      return values.map((v) => ({
        symbol: data.meta?.symbol || symbol,
        open: parseFloat(v.open),
        high: parseFloat(v.high),
        low: parseFloat(v.low),
        close: parseFloat(v.close),
        volume: parseInt(v.volume, 10) || 0,
        quoteAt: new Date(v.datetime),
        source: 'twelve_data',
      }));
    } catch (err) {
      logger.error(`Twelve Data getTimeSeries falhou para ${symbol}`, {
        message: err.message,
        symbol,
      });
      throw err;
    }
  }

  async getMarketStatus() {
    try {
      const response = await this.client.get('/time_series', {
        params: {
          symbol: 'PETR4.SA',
          interval: '1day',
          outputsize: 1,
          apikey: this.apiKey,
        },
      });
      return {
        provider: 'twelve_data',
        available: true,
        checkedAt: new Date(),
      };
    } catch (err) {
      return {
        provider: 'twelve_data',
        available: false,
        error: err.message,
        checkedAt: new Date(),
      };
    }
  }
}

/**
 * Factory para criar o adaptador de mercado configurado.
 */
export function createMarketDataAdapter() {
  return new TwelveDataAdapter();
}