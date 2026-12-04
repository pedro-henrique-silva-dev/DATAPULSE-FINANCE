import { authService } from '../services/auth.service.js';
import { env } from '../config/env.js';
import { unauthorized } from '../utils/AppError.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: env.cookieSecure ? 'none' : 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
};

export const authController = {
  async register(req, res, next) {
    try {
      const result = await authService.register({
        ...req.body,
        ipAddress: req.ip,
      });
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
      res.status(201).json({ success: true, data: { accessToken: result.accessToken, user: result.user } });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const result = await authService.login({
        ...req.body,
        ipAddress: req.ip,
      });
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
      res.json({ success: true, data: { accessToken: result.accessToken, user: result.user } });
    } catch (err) {
      next(err);
    }
  },

  async demo(req, res, next) {
    try {
      const result = await authService.demoLogin({ ipAddress: req.ip });
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
      res.json({ success: true, data: { accessToken: result.accessToken, user: result.user } });
    } catch (err) {
      next(err);
    }
  },

  async refresh(req, res, next) {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (!refreshToken) {
        return next(unauthorized('Refresh token ausente.'));
      }
      const result = await authService.refresh(refreshToken);
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
      res.json({ success: true, data: { accessToken: result.accessToken } });
    } catch (err) {
      res.clearCookie('refreshToken', { path: '/' });
      next(unauthorized('Refresh token inválido ou expirado.'));
    }
  },

  async logout(req, res, next) {
    try {
      res.clearCookie('refreshToken', { path: '/' });
      res.json({ success: true, message: 'Logout realizado com sucesso.' });
    } catch (err) {
      next(err);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authService.getMe(req.user.id);
      res.json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req, res, next) {
    try {
      const user = await authService.updateProfile(req.user.id, req.body);
      res.json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  },

  async changePassword(req, res, next) {
    try {
      await authService.changePassword(req.user.id, req.user.email, req.body);
      res.clearCookie('refreshToken', { path: '/' });
      res.json({ success: true, message: 'Senha alterada com sucesso. Faça login novamente.' });
    } catch (err) {
      next(err);
    }
  },
};
