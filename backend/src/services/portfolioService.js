import { portfolioRepository } from "../repositories/index.js";
import { assetRepository } from "../repositories/index.js";
import { assetQuoteRepository } from "../repositories/index.js";
import { notFound, badRequest } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

export const portfolioService = {
  async createPortfolio(userId, { name }) {
    const trimmed = String(name || '').trim();
    if (trimmed.length < 2) {
      throw badRequest('Informe um nome com pelo menos 2 caracteres.');
    }
    const portfolio = await portfolioRepository.create({ userId, name: trimmed });
    return portfolio;
  },

  async listPortfolios(userId) {
    return portfolioRepository.findByUser(userId);
  },

  async getPortfolio(userId, portfolioId) {
    const portfolio = await portfolioRepository.findById(portfolioId, userId);
    if (!portfolio) throw notFound("Carteira não encontrada");

    const assets = await portfolioRepository.getAssetsWithQuotes(portfolioId);
    
    const enriched = assets.map((item) => {
      const currentPrice = item.current_price ? Number(item.current_price) : 0;
      const purchasePrice = Number(item.purchase_price);
      const quantity = Number(item.quantity);
      const currentValue = currentPrice * quantity;
      const investedValue = purchasePrice * quantity;
      const gainLoss = currentValue - investedValue;
      const gainLossPercent = investedValue > 0 ? (gainLoss / investedValue) * 100 : 0;

      return {
        ...item,
        currentPrice,
        currentValue,
        investedValue,
        gainLoss,
        gainLossPercent,
      };
    });

    const totalInvested = enriched.reduce((sum, a) => sum + Number(a.investedValue), 0);
    const totalCurrent = enriched.reduce((sum, a) => sum + Number(a.currentValue), 0);
    const totalGainLoss = totalCurrent - totalInvested;

    return {
      ...portfolio,
      assets: enriched,
      summary: {
        totalInvested,
        totalCurrent,
        totalGainLoss,
        totalGainLossPercent: totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0,
        assetCount: enriched.length,
      },
    };
  },

  async addAssetToPortfolio(userId, portfolioId, { assetSymbol, quantity, purchasePrice, purchaseDate }) {
    const portfolio = await portfolioRepository.findById(portfolioId, userId);
    if (!portfolio) throw notFound("Carteira não encontrada");

    const normalizedSymbol = String(assetSymbol || '').trim().toUpperCase();
    if (!normalizedSymbol) throw badRequest("Informe o símbolo do ativo.");

    const qty = Number(quantity);
    const price = Number(purchasePrice);
    if (!Number.isFinite(qty) || qty <= 0) {
      throw badRequest("Quantidade deve ser maior que zero.");
    }
    if (!Number.isFinite(price) || price < 0) {
      throw badRequest("Preço de compra inválido.");
    }

    const asset = await assetRepository.findBySymbol(normalizedSymbol);
    if (!asset) throw notFound(`Ativo ${normalizedSymbol} não encontrado`);

    await portfolioRepository.addAsset(
      portfolioId,
      asset.id,
      qty,
      price,
      purchaseDate || new Date()
    );

    return this.getPortfolio(userId, portfolioId);
  },

  async removeAssetFromPortfolio(userId, portfolioId, assetSymbol) {
    const portfolio = await portfolioRepository.findById(portfolioId, userId);
    if (!portfolio) throw notFound("Carteira não encontrada");

    const normalizedSymbol = String(assetSymbol || '').trim().toUpperCase();
    const asset = await assetRepository.findBySymbol(normalizedSymbol);
    if (!asset) throw notFound(`Ativo ${normalizedSymbol} não encontrado`);

    await portfolioRepository.removeAsset(portfolioId, asset.id);

    return this.getPortfolio(userId, portfolioId);
  },
};

