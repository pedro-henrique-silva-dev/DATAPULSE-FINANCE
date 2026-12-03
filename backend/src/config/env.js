import dotenv from 'dotenv';

dotenv.config();

const isTest = process.env.NODE_ENV === 'test';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  isTest,
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL || '',
  dbDriver: process.env.DB_DRIVER || (isTest ? 'pglite' : (process.env.DATABASE_URL ? 'postgres' : 'pglite')),
  pgliteDataDir: process.env.PGLITE_DATA_DIR || (isTest ? 'memory://' : './.pglite'),
  jwtSecret: process.env.JWT_SECRET || (isTest ? 'test-access-secret-data-plus-2026' : 'dev-access-secret-change-in-production'),
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || (isTest ? 'test-refresh-secret-data-plus-2026' : 'dev-refresh-secret-change-in-production'),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  marketApiKey: process.env.MARKET_API_KEY || '',
  marketApiBaseUrl: process.env.MARKET_API_BASE_URL || 'https://api.twelvedata.com',
  syncCronExpression: process.env.SYNC_CRON_EXPRESSION || '*/15 * * * *',
};

if (env.isProd && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16)) {
  throw new Error('JWT_SECRET must be set and at least 16 characters in production.');
}
