-- DataPulse Finance - Tabelas financeiras
-- Migration: 002_financial_tables.sql

-- Catálogo de ativos financeiros monitorados
CREATE TABLE IF NOT EXISTS assets (
  id SERIAL PRIMARY KEY,
  symbol VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  market VARCHAR(50) NOT NULL DEFAULT 'B3',
  currency VARCHAR(10) NOT NULL DEFAULT 'BRL',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Cotações históricas de ativos
CREATE TABLE IF NOT EXISTS asset_quotes (
  id SERIAL PRIMARY KEY,
  asset_id INTEGER NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  open_price NUMERIC(18, 4),
  high_price NUMERIC(18, 4),
  low_price NUMERIC(18, 4),
  close_price NUMERIC(18, 4) NOT NULL,
  variation_percent NUMERIC(10, 4),
  volume BIGINT,
  quote_at TIMESTAMPTZ NOT NULL,
  source VARCHAR(50) NOT NULL DEFAULT 'twelve_data',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Listas de acompanhamento (watchlists) por usuário
CREATE TABLE IF NOT EXISTS watchlists (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL DEFAULT 'Minha Lista',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Junção entre watchlists e ativos
CREATE TABLE IF NOT EXISTS watchlist_assets (
  id SERIAL PRIMARY KEY,
  watchlist_id INTEGER NOT NULL REFERENCES watchlists(id) ON DELETE CASCADE,
  asset_id INTEGER NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (watchlist_id, asset_id)
);

-- Carteiras virtuais por usuário (simulação)
CREATE TABLE IF NOT EXISTS portfolios (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL DEFAULT 'Carteira Virtual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ativos alocados na carteira virtual (simulação)
CREATE TABLE IF NOT EXISTS portfolio_assets (
  id SERIAL PRIMARY KEY,
  portfolio_id INTEGER NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  asset_id INTEGER NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  quantity NUMERIC(18, 6) NOT NULL DEFAULT 0,
  purchase_price NUMERIC(18, 4) NOT NULL DEFAULT 0,
  purchase_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (portfolio_id, asset_id)
);

-- Histórico de sincronizações com a API financeira
CREATE TABLE IF NOT EXISTS synchronization_history (
  id SERIAL PRIMARY KEY,
  provider VARCHAR(50) NOT NULL DEFAULT 'twelve_data',
  records_processed INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'partial', 'failed')),
  error_message TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

-- Índices para desempenho e isolamento
CREATE INDEX IF NOT EXISTS idx_assets_symbol ON assets(symbol);
CREATE INDEX IF NOT EXISTS idx_assets_market ON assets(market);
CREATE INDEX IF NOT EXISTS idx_asset_quotes_asset_id ON asset_quotes(asset_id);
CREATE INDEX IF NOT EXISTS idx_asset_quotes_quote_at ON asset_quotes(quote_at DESC);
CREATE INDEX IF NOT EXISTS idx_asset_quotes_asset_quote ON asset_quotes(asset_id, quote_at DESC);
CREATE INDEX IF NOT EXISTS idx_watchlists_user_id ON watchlists(user_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_assets_watchlist_id ON watchlist_assets(watchlist_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_assets_asset_id ON watchlist_assets(asset_id);
CREATE INDEX IF NOT EXISTS idx_portfolios_user_id ON portfolios(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_assets_portfolio_id ON portfolio_assets(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_assets_asset_id ON portfolio_assets(asset_id);
CREATE INDEX IF NOT EXISTS idx_sync_history_status ON synchronization_history(status);
CREATE INDEX IF NOT EXISTS idx_sync_history_started_at ON synchronization_history(started_at DESC);