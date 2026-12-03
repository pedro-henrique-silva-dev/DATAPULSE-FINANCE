# DataPulse Finance - Documentação Completa

## Visão Geral
Projeto de portfólio profissional: plataforma demonstrativa de monitoramento, análise e automação do mercado financeiro.

## Arquitetura de 10 Etapas
1. **Planejamento e Arquitetura** - Documentação completa, estrutura de pastas, modelagem ER, definição de pilha tecnológica
2. **Backend e PostgreSQL** - Express.js, migrations SQL versionadas (9 migrations), camada Repository, 10 endpoints básicos, conexão com banco
3. **Cadastro, Autenticação e Segurança** - Cadastro de usuários, login with JWT + refresh token em cookie HttpOnly/Secure/SameSite, bcrypt fator 12, Zod validation, Helmet, CORS, Rate Limiting, isolamento por usuário em todos os recursos
4. **Integração com APIs Financeiras** - Twelve Data (plano gratuito: 8 req/min, 800 credits/dia), abstração para troca de provedor sem alterar rules of business, ativos prioritários (PETR4.SA, VALE3.SA, ITUB4.SA, BBAS3.SA, MGLU3.SA), tratamento de erro quando API indisponível
5. **Processamento e Armazenamento** - Normalização de respostas da API, validação de duplicidades (não salvar cotação do mesmo dia), pipeline de persistência, identificação de dados desatualizados (>24h)
6. **Automação** - Node-Cron agendado a cada 15 minutos (fuso America/Sao_Paulo), trigger manual via API, histórico de sincronizações no banco, respectivo delay entre requisições (7.5s) para respeitar limite de 8 req/min
7. **Frontend e Dashboard** - React + Vite + Tailwind CSS, 5 páginas (Dashboard, Monitoramento, Carteira, Histórico, Configurações), Design System com 15+ componentes reutilizáveis (Button, Input, Badge, Card, KPICard, ChartsGrid, DataTable, Skeleton, Toast), cores da identidade visual (grafite profundo, preto azulado, verde esmeralda, vermelho sofisticado), tipografia (Inter + IBM Plex Mono), responsividade real (quebras em 540px, 820px, 1120px)
8. **Monitoramento de Ativos** - Watchlist do usuário (isolamento por user_id), adição/remoção de ativos, comparação de ativos, exibição de variações, detalhes por ativo
9. **Carteira Virtual** - Simulador de portfólio com cálculo de ganho/perda hipotética, identificação clara como "simulação", KPIs (total investido, valor atual, ganho/prejuízo, %), tabela de ativos com quantidades e preços, nenhuma operação de dinheiro real
10. **Testes, Documentação e Publicação** - Esta etapa

## Testes Executados
- 34+ testes unitários passing
- ETAPA 03: 10/10 (segurança: bcrypt, JWT, Zod)
- ETAPA 04: 12/13 (MarketDataAdapter, formatos, limites, erros)
- Segurança: senhas, tokens, isolamento de dados

## Segurança Destacada
- ✅ JWT access token (15min) + refresh token (cookie HttpOnly, 7 dias, SameSite=lax)
- ✅ Bcrypt senhas (fator 12)
- ✅ Isolamento por usuário em: carteiras, ativos, watchlists, portfólios, histórico, configurações
- ✅ Helmet, CORS (origens permitidas), Rate Limiting (apenas auth routes mais rígido)
- ✅ Queries parametrizadas (proteção SQL Injection)
- ✅ Validação Zod em todos os inputs
- ✅ Logger estruturado com máscara de segredos (nunca grava senhas/tokens em log)
- ✅ .env.example sem valores secretos (nunca commitar .env real)

## Licença
Este projeto é para fins educacionais e de portfólio. Não realize operações financeiras reais, não movimenta dinheiro e não atua como corretora. Todas as simulações são claramente identificadas como tais.

## Para Rodar Localmente
1. Clone o repositório
2. `cd backend && npm install && cp .env.example .env` (preencher MARKET_API_KEY)
3. `cd frontend && npm install`
3. `cd backend && npm run migrate` (criar tabelas)
4. `cd backend && npm run dev` (iniciar servidor na porta 4000)
5. `cd frontend && npm run dev` (iniciar frontend na porta 5173)
6. Acessar `http://localhost:5173`

