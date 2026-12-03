import { assetRepository, watchlistRepository } from '../repositories/index.js';
import { badRequest, notFound } from '../utils/AppError.js';

export const watchlistService = {
  async list(userId) {
    const lists = await watchlistRepository.findByUser(userId);
    const withAssets = [];
    for (const list of lists) {
      const assets = await watchlistRepository.getAssets(list.id);
      withAssets.push({ ...list, assets });
    }
    return withAssets;
  },

  async create(userId, { name }) {
    const trimmed = String(name || '').trim();
    if (trimmed.length < 2) {
      throw badRequest('Informe um nome com pelo menos 2 caracteres.');
    }
    return watchlistRepository.create({ userId, name: trimmed });
  },

  async addAsset(userId, watchlistId, symbol) {
    const list = await watchlistRepository.findById(watchlistId, userId);
    if (!list) throw notFound('Lista de monitoramento não encontrada.');

    const normalized = String(symbol || '').trim().toUpperCase();
    if (!normalized) throw badRequest('Informe o símbolo do ativo.');

    const asset = await assetRepository.findBySymbol(normalized);
    if (!asset) throw notFound(`Ativo ${normalized} não está no catálogo.`);

    await watchlistRepository.addAsset(list.id, asset.id);
    return watchlistRepository.getAssets(list.id);
  },

  async removeAsset(userId, watchlistId, symbol) {
    const list = await watchlistRepository.findById(watchlistId, userId);
    if (!list) throw notFound('Lista de monitoramento não encontrada.');

    const asset = await assetRepository.findBySymbol(String(symbol || '').trim().toUpperCase());
    if (!asset) throw notFound('Ativo não encontrado.');

    await watchlistRepository.removeAsset(list.id, asset.id);
    return watchlistRepository.getAssets(list.id);
  },
};
