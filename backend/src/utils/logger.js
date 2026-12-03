import { env } from '../config/env.js';

const sensitiveKeys = /^(password|token|secret|api_key|apikey|authorization|refresh_token|access_token)$/i;

function maskSensitive(value) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') {
    if (value.split('.').length === 3 && value.length > 20) return '[TOKEN_MASCARADO]';
    if (sensitiveKeys.test(value)) return '[VALOR_MASCARADO]';
    return value;
  }
  if (Array.isArray(value)) return value.map(item => maskSensitive(item));
  if (typeof value === 'object') {
    const masked = {};
    for (const [key, val] of Object.entries(value)) {
      if (sensitiveKeys.test(key)) {
        masked[key] = '[VALOR_MASCARADO]';
      } else {
        masked[key] = maskSensitive(val);
      }
    }
    return masked;
  }
  return value;
}

export function log(level, message, meta = {}) {
  const timestamp = new Date().toISOString();
  const safeMeta = maskSensitive(meta);
  const entry = JSON.stringify({
    level,
    timestamp,
    message,
    ...safeMeta,
  });

  if (level === 'error') {
    console.error(entry);
  } else if (env.nodeEnv !== 'production') {
    console.log(entry);
  }
}

export const logger = {
  info: (message, meta) => log('info', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  error: (message, meta) => log('error', message, meta),
  maskSensitive,
};