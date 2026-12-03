import { verifyAccessToken } from '../utils/jwt.js';
import { unauthorized, forbidden } from '../utils/AppError.js';
import { query } from '../db/pool.js';

export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(unauthorized('Token de autenticação ausente.'));
    }

    const token = authHeader.slice(7).trim();
    const decoded = verifyAccessToken(token);

    const { rows } = await query(
      `SELECT u.id, u.organization_id, u.name, u.email, u.role, u.status, u.avatar_color,
              o.name AS organization_name, o.plan AS organization_plan
       FROM users u
       JOIN organizations o ON o.id = u.organization_id
       WHERE u.id = $1`,
      [decoded.sub]
    );

    const user = rows[0];
    if (!user || user.status !== 'active') {
      return next(unauthorized('Usuário inválido ou inativo.'));
    }

    req.user = user;
    return next();
  } catch {
    return next(unauthorized('Token inválido ou expirado.'));
  }
}

export function authorize(allowedRoles = []) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(unauthorized());
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      return next(forbidden('Permissão insuficiente para esta operação.'));
    }
    return next();
  };
}
