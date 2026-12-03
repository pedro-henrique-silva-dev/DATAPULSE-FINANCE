# DataPulse Finance - Backend

## Apresentação
Backend da plataforma DataPulse Finance - plataforma demonstrativa de monitoramento, análise e automação do mercado financeiro.

## Objetivos
- Permitir acompanhamento de ativos financeiros
- Consultar cotações e históricos
- Analisar indicadores de carteira
- Simular carteiras de investimento
- Automação de sincronização de dados

## Tecnologias
- Node.js ^20.0.0
- Express.js ^4.21.2
- PostgreSQL ^8.13.1
- JWT + bcrypt para autenticação
- Twelve Data API para cotações
- Jest + Supertest para testes

## Arquitetura
- Camadas: Controllers → Routes → Services → Repositories → Middlewares
- Migrações versionadas em SQL
- Isolamento de dados por usuário (FKs + queries filtradas)
- Logger estruturado com máscara de segredos

## Endpoints Principais
- `GET /api/health` - Status do servidor
- `POST /api/auth/register` - Cadastro de usuário
- `POST /api/auth/login` - Login com JWT + refresh token em cookie
- `POST /api/auth/refresh` - Renovar access token
- `POST /api/auth/logout` - Logout (clear cookie)
- `GET /api/market/quotes/latest` - Cotações mais recentes
- `GET /api/market/quotes/:symbol` - Cotação por símbolo
- `GET /api/market/status` - Status da conexão com API
- `POST /api/market/sync` - Sincronização manual de ativos prioritários
- `GET /api/portfolios` - Listar carteiras virtuais
- `POST /api/portfolios` - Criar nova carteira
- `POST /api/portfolios/:id/assets` - Adicionar ativo à carteira (simulação)
- `DELETE /api/portfolios/:id/assets/:symbol` - Remover ativo da carteira

## Variáveis de Ambiente
Verifique o arquivo `.env.example` para todas as variáveis necessárias.

## Segurança
- Senhas protegidas com bcrypt (fator 12)
- JWT access token (expiração: 15 min) + refresh token (cookie HttpOnly, 7 dias)
- Helmet, CORS com origens permitidas
- Rate limiting em rotas de auth
- Queries parametrizadas (proteção contra SQL Injection)
- Validação de entrada com Zod

## Testes
Executar: `npm test`
Testes cobrem: auth, rotas, serviços, integração API, repositories

