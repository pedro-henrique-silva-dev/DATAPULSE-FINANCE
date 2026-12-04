import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authRepository } from '../repositories/auth.repository.js';
import { auditRepository } from '../repositories/audit.repository.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { badRequest, conflict, unauthorized } from '../utils/AppError.js';
import { env } from '../config/env.js';

function sanitizeUser(user) {
  return {
    id: user.id,
    organizationId: user.organization_id,
    organizationName: user.organization_name,
    organizationPlan: user.organization_plan,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    avatarColor: user.avatar_color,
    lastLoginAt: user.last_login_at,
    createdAt: user.created_at,
  };
}

function slugify(text) {
  const base = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'org'}-${suffix}`;
}

export const authService = {
  async register({ name, email, password, organizationName, ipAddress }) {
    const existing = await authRepository.findUserByEmail(email);
    if (existing) {
      throw conflict('Já existe uma conta cadastrada com este e-mail.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await authRepository.createOrganizationWithAdmin({
      organizationName,
      slug: slugify(organizationName),
      name,
      email,
      passwordHash,
    });

    await auditRepository.create({
      organizationId: user.organization_id,
      userId: user.id,
      action: 'USER_REGISTERED',
      entityType: 'user',
      entityId: user.id,
      details: { email: user.email, organizationName },
      ipAddress,
    });

    const accessToken = signAccessToken({ sub: user.id, org: user.organization_id, role: user.role });
    const refreshToken = signRefreshToken({ sub: user.id, org: user.organization_id, role: user.role });

    return { accessToken, refreshToken, user: sanitizeUser(user) };
  },

  async login({ email, password, ipAddress }) {
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
      throw unauthorized('Credenciais inválidas.');
    }

    if (user.status !== 'active') {
      throw unauthorized('Conta desativada. Contate o administrador.');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw unauthorized('Credenciais inválidas.');
    }

    await authRepository.updateLastLogin(user.id);
    await auditRepository.create({
      organizationId: user.organization_id,
      userId: user.id,
      action: 'USER_LOGIN',
      entityType: 'user',
      entityId: user.id,
      details: { email: user.email },
      ipAddress,
    });

    const accessToken = signAccessToken({ sub: user.id, org: user.organization_id, role: user.role });
    const refreshToken = signRefreshToken({ sub: user.id, org: user.organization_id, role: user.role });

    return { accessToken, refreshToken, user: sanitizeUser(user) };
  },

  async demoLogin({ ipAddress }) {
    const demoEmail = process.env.DEMO_USER_EMAIL || 'admin@dataplus.io';
    const user = await authRepository.findUserByEmail(demoEmail);
    if (!user || user.status !== 'active') {
      throw unauthorized('Conta de demonstração indisponível.');
    }

    await authRepository.updateLastLogin(user.id);
    await auditRepository.create({
      organizationId: user.organization_id,
      userId: user.id,
      action: 'USER_DEMO_LOGIN',
      entityType: 'user',
      entityId: user.id,
      details: { mode: 'demo' },
      ipAddress,
    });

    const accessToken = signAccessToken({ sub: user.id, org: user.organization_id, role: user.role });
    const refreshToken = signRefreshToken({ sub: user.id, org: user.organization_id, role: user.role });

    return { accessToken, refreshToken, user: sanitizeUser(user) };
  },

  async refresh(refreshTokenValue) {
    const decoded = verifyRefreshToken(refreshTokenValue);
    const accessToken = signAccessToken({ sub: decoded.sub, org: decoded.org, role: decoded.role });
    const newRefreshToken = signRefreshToken({ sub: decoded.sub, org: decoded.org, role: decoded.role });
    return { accessToken, refreshToken: newRefreshToken };
  },

  async getMe(userId) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw unauthorized('Usuário não encontrado.');
    }
    return sanitizeUser(user);
  },

  async updateProfile(userId, data) {
    const updated = await authRepository.updateProfile(userId, data);
    if (!updated) throw unauthorized('Usuário não encontrado.');
    const full = await authRepository.findUserById(userId);
    return sanitizeUser(full);
  },

  async changePassword(userId, email, { currentPassword, newPassword }) {
    const user = await authRepository.findUserByEmail(email);
    if (!user) throw unauthorized('Usuário não encontrado.');

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      throw badRequest('Senha atual incorreta.');
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await authRepository.updatePassword(userId, newHash);
  },
};
