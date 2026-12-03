import { portfolioRepository } from "../repositories/index.js";
import { assetRepository } from "../repositories/index.js";
import { assetQuoteRepository } from "../repositories/index.js";
import { notFound, badRequest } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

export const portfolioService = {
  async createPortfolio(userId, { name }) {
    const portfolio = await portfolioRepository.create({ userId, name });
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

    const asset = await assetRepository.findBySymbol(assetSymbol);
    if (!asset) throw notFound(`Ativo ${assetSymbol} não encontrado`);

    const result = await portfolioRepository.addAsset(
      portfolioId,
      asset.id,
      quantity,
      purchasePrice,
      purchaseDate
    );

    return portfolioRepository.getAssetsWithQuotes(portfolioId);
  },

  async removeAssetFromPortfolio(userId, portfolioId, assetSymbol) {
    const portfolio = await portfolioRepository.findById(portfolioId, userId);
    if (!portfolio) throw notFound("Carteira não encontrada");

    const asset = await assetRepository.findBySymbol(assetSymbol);
    if (!asset) throw notFound(`Ativo ${assetSymbol} não encontrado`);

    await portfolioRepository.removeAsset(portfolioId, asset.id);

    return portfolioRepository.getAssetsWithQuotes(portfolioId);
  },
};

