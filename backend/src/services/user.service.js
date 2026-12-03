import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories/user.repository.js';
import { authRepository } from '../repositories/auth.repository.js';
import { auditRepository } from '../repositories/audit.repository.js';
import { badRequest, conflict, notFound } from '../utils/AppError.js';

export const userService = {
  async list(organizationId) {
    return userRepository.findAllByOrg(organizationId);
  },

  async create(organizationId, actorId, data, ipAddress) {
    const existing = await authRepository.findUserByEmail(data.email);
    if (existing) {
      throw conflict('Já existe um usuário com este e-mail.');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const created = await userRepository.create({
      organizationId,
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role,
      avatarColor: data.avatarColor,
    });

    await auditRepository.create({
      organizationId,
      userId: actorId,
      action: 'USER_CREATED',
      entityType: 'user',
      entityId: created.id,
      details: { email: created.email, role: created.role },
      ipAddress,
    });

    return created;
  },

  async update(id, organizationId, actorId, data, ipAddress) {
    const target = await userRepository.findByIdAndOrg(id, organizationId);
    if (!target) throw notFound('Usuário não encontrado.');

    const removingAdminPrivilege =
      target.role === 'admin' &&
      target.status === 'active' &&
      ((data.role && data.role !== 'admin') || data.status === 'inactive');

    if (removingAdminPrivilege) {
      const activeAdmins = await userRepository.countActiveAdmins(organizationId);
      if (activeAdmins <= 1) {
        throw badRequest('A organização precisa ter pelo menos um administrador ativo.');
      }
    }

    const updated = await userRepository.update(id, organizationId, data);

    await auditRepository.create({
      organizationId,
      userId: actorId,
      action: 'USER_UPDATED',
      entityType: 'user',
      entityId: updated.id,
      details: { role: updated.role, status: updated.status },
      ipAddress,
    });

    return updated;
  },

  async remove(id, organizationId, actorId, ipAddress) {
    if (Number(id) === Number(actorId)) {
      throw badRequest('Você não pode excluir sua própria conta.');
    }

    const target = await userRepository.findByIdAndOrg(id, organizationId);
    if (!target) throw notFound('Usuário não encontrado.');

    if (target.role === 'admin' && target.status === 'active') {
      const activeAdmins = await userRepository.countActiveAdmins(organizationId);
      if (activeAdmins <= 1) {
        throw badRequest('Não é possível excluir o último administrador ativo.');
      }
    }

    const removed = await userRepository.remove(id, organizationId);

    await auditRepository.create({
      organizationId,
      userId: actorId,
      action: 'USER_DELETED',
      entityType: 'user',
      entityId: removed.id,
      details: { email: removed.email },
      ipAddress,
    });

    return removed;
  },
};
