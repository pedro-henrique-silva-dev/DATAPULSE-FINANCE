export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const badRequest = (message, details = null) =>
  new AppError(message, 400, 'BAD_REQUEST', details);

export const unauthorized = (message = 'Não autorizado. Faça login para continuar.') =>
  new AppError(message, 401, 'UNAUTHORIZED');

export const forbidden = (message = 'Você não tem permissão para realizar esta ação.') =>
  new AppError(message, 403, 'FORBIDDEN');

export const notFound = (message = 'Recurso não encontrado.') =>
  new AppError(message, 404, 'NOT_FOUND');

export const conflict = (message = 'Conflito de dados.') =>
  new AppError(message, 409, 'CONFLICT');
