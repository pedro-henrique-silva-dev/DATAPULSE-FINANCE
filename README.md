# DataPulse Finance

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL%20%2F%20PGlite-SQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

Plataforma web full-stack em produção para monitoramento de ativos da B3, análise de cotações históricas, gestão de listas de acompanhamento (*watchlists*) e simulação educacional de carteiras de investimento.

> **Aviso:** Esta é uma plataforma educacional e demonstrativa. Não realiza operações financeiras reais, não movimenta dinheiro e não atua como corretora.

---

## Demonstração Online

O sistema encontra-se publicado e acessível na internet:

- **Frontend:** https://datapulse-finance-2igz.vercel.app/
- **Backend:** https://datapulse-finance-rit2.vercel.app/
- **Health check da API:** https://datapulse-finance-rit2.vercel.app/api/health

- **Repositório GitHub:** https://github.com/pedro-henrique-silva-dev/DATAPULSE-FINANCE

---

## Deploy em Produção

Tanto o frontend quanto o backend estão hospedados na **Vercel**, conectados diretamente à branch `main` deste repositório:

- **Frontend (`frontend/`):** aplicação React + Vite servida como SPA com proxy de `/api/*` configurado em `frontend/vercel.json` para o backend em produção.
- **Backend (`backend/`):** API REST Express executada como função serverless na Vercel via `backend/api/index.js`, com inicialização automática de migrations, seed e catálogo B3.

---

## Funcionalidades Implementadas

- **Autenticação e Conta Demo:** cadastro de usuário e organização, login com JWT, atualização de perfil, alteração de senha e botão **"Entrar com conta demo"** autenticado via endpoint dedicado (`POST /api/auth/demo`), sem exposição de credenciais no frontend.
- **Dashboard Financeiro:** KPIs consolidados (patrimônio simulado, ativos no catálogo, variação média diária e itens monitorados), gráficos comparativos de preço e variação percentual e tabela de cotações da B3 (`PETR4.SA`, `VALE3.SA`, `ITUB4.SA`, `BBAS3.SA`, `MGLU3.SA`).
- **Monitoramento (Watchlists):** criação de listas personalizadas isoladas por usuário, adição/remoção idempotente de ativos, comparação lado a lado e visualização de histórico de cotações.
- **Carteira Virtual (Simulação):** criação de portfólios simulados, alocação de ativos com quantidade e preço hipotético de compra, cálculo automático de ganho/perda e gráficos de alocação.
- **Histórico de Sincronizações:** registro de execuções automáticas (via `node-cron` a cada 15 minutos, fuso `America/Sao_Paulo`) e disparo manual de sincronização.
- **Configurações:** edição de perfil, alteração de senha e consulta de status do provedor financeiro.

---

## Tecnologias Utilizadas

- **Frontend:** React 19, React Router DOM 7, Vite 6, Recharts, Lucide React, CSS Design Tokens.
- **Backend:** Node.js, Express 4, Zod, `jsonwebtoken`, `bcryptjs`, `node-cron`, `helmet`, `cors`, `express-rate-limit`, `cookie-parser`, `axios`.
- **Banco de Dados:** PostgreSQL (`pg`) e `@electric-sql/pglite` (fallback local/serverless).
- **Integrações:** Twelve Data API (com catálogo demonstrativo inicial).
- **Testes:** `node --test` (unitários, repositório e integração).
- **Hospedagem:** Vercel.

---

## Estrutura do Projeto

```text
data plus/
├── backend/
│   ├── api/                # Entrypoint serverless para Vercel
│   ├── src/
│   │   ├── config/         # Variáveis de ambiente
│   │   ├── controllers/    # Controladores HTTP
│   │   ├── db/             # Pool, migrations SQL, seed e catálogo B3
│   │   ├── integrations/   # MarketDataAdapter (Twelve Data)
│   │   ├── jobs/           # Agendamento cron de sincronização
│   │   ├── middlewares/    # Autenticação, validação e erros
│   │   ├── repositories/   # Acesso a dados SQL parametrizado
│   │   ├── routes/         # Rotas REST (/api/*)
│   │   └── services/       # Regras de negócio
│   └── tests/              # Suítes de teste (node --test)
└── frontend/
    ├── src/
    │   ├── components/     # Design System reutilizável
    │   ├── context/        # AuthContext e ToastContext
    │   ├── layout/         # MainLayout, Sidebar e Header
    │   ├── pages/          # Login, Dashboard, Monitoramento, Carteira, Histórico, Configurações
    │   ├── services/       # Cliente HTTP (fetch) e endpoints
    │   └── styles/         # Tokens e estilos globais responsivos
    └── vercel.json         # Rewrites SPA + proxy /api/*
```

---

## Capturas de Tela

Capturas reais da aplicação em produção:

### Login e Dashboard

![Tela de Login](docs/screenshots/login.png)

![Dashboard Principal](docs/screenshots/dashboard.png)

### Monitoramento e Carteira Virtual

![Monitoramento e Watchlists](docs/screenshots/monitoramento.png)

![Carteira Virtual Simulada](docs/screenshots/carteira.png)

![Histórico de Sincronizações](docs/screenshots/historico.png)

---

## Execução Local

### 1. Clonar o repositório
```bash
git clone https://github.com/pedro-henrique-silva-dev/DATAPULSE-FINANCE.git
cd DATAPULSE-FINANCE
```

### 2. Configurar e iniciar o Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Principais variáveis em `backend/.env` (utilize valores próprios e nunca versione o `.env`):
- `PORT=4000`
- `DATABASE_URL` *(opcional em desenvolvimento; sem PostgreSQL ativo, o sistema utiliza PGlite local)*
- `JWT_SECRET` e `JWT_REFRESH_SECRET` *(chaves aleatórias distintas com 16+ caracteres)*
- `CORS_ORIGIN=http://localhost:5173`
- `MARKET_API_KEY` *(chave da Twelve Data, opcional em modo demonstração)*

### 3. Configurar e iniciar o Frontend
```bash
cd ../frontend
npm install
npm run dev
```

Durante o desenvolvimento no computador, acesse o frontend em `http://localhost:5173`.

---

## Testes e Build

```bash
cd backend
npm test
```

```bash
cd frontend
npm run build
```

---

## Licença

Este projeto está sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.

> DataPulse Finance é um projeto educacional e de portfólio. Não realiza operações financeiras reais.
