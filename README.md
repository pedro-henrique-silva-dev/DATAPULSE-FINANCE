# DataPulse Finance

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL%20%2F%20PGlite-SQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

Plataforma web full-stack para monitoramento de ativos da B3, análise de cotações históricas, gestão de listas de acompanhamento (*watchlists*) e simulação educacional de carteiras de investimento.

> **Aviso:** Esta é uma plataforma educacional e demonstrativa. Não realiza operações financeiras reais, não movimenta dinheiro e não atua como corretora.

---

## Demonstração

- **Aplicação em produção (Frontend):** https://datapulse-finance-2igz.vercel.app/
- **Repositório GitHub:** https://github.com/pedro-henrique-silva-dev/DATAPULSE-FINANCE

---

## Objetivo e Problema Resolvido

Investidores iniciantes e estudantes de engenharia de software frequentemente precisam acompanhar cotações da B3, comparar variações diárias e simular alocações sem expor capital real. O **DataPulse Finance** centraliza essas rotinas em uma interface única com autenticação segura, isolamento multiusuário, sincronização automatizada com provedor externo e cálculos de rentabilidade hipotética em tempo real.

### Principais Diferenciais
- **Arquitetura desacoplada:** Camada de abstração (`MarketDataAdapter`) para provedores financeiros, permitindo trocar a API externa sem alterar regras de negócio.
- **Banco flexível:** Suporte nativo a PostgreSQL em produção e fallback automático para `@electric-sql/pglite` em desenvolvimento/testes.
- **Segurança por padrão:** JWT de curta duração, *refresh token* em cookie `HttpOnly`, senhas com `bcryptjs` (fator 12), validação com `zod`, `helmet`, `cors` e *rate limiting*.
- **Acesso demonstrativo seguro:** Botão **"Entrar com conta demo"** autenticado via endpoint dedicado no backend (`POST /api/auth/demo`), sem expor senhas na interface ou no código do frontend.

---

## Funcionalidades

- **Autenticação e Conta Demo:** Cadastro de usuário/organização, login com JWT, atualização de perfil, alteração de senha e acesso rápido via conta demonstrativa.
- **Dashboard Financeiro:** KPIs consolidados (patrimônio simulado, ativos no catálogo, variação média diária e itens monitorados), gráficos comparativos de preço e variação (%) e tabela de cotações da B3 (`PETR4.SA`, `VALE3.SA`, `ITUB4.SA`, `BBAS3.SA`, `MGLU3.SA`).
- **Monitoramento (Watchlists):** Criação de listas personalizadas por usuário, adição/remoção idempotente de ativos, comparação lado a lado e visualização de histórico de cotações.
- **Carteira Virtual (Simulação):** Criação de portfólios simulados, alocação de ativos com quantidade e preço hipotético de compra, cálculo automático de ganho/perda e gráficos de alocação.
- **Histórico de Sincronizações:** Registro de execuções automáticas (via `node-cron` a cada 15 minutos, fuso `America/Sao_Paulo`) e disparo manual de sincronização.
- **Configurações:** Edição de nome do usuário, troca de senha e verificação de status do provedor de mercado.

---

## Tecnologias Utilizadas

- **Frontend:** React 19, React Router DOM 7, Vite 6, Recharts, Lucide React, CSS Design Tokens.
- **Backend:** Node.js, Express 4, Zod, JSON Web Token (`jsonwebtoken`), `bcryptjs`, `node-cron`, `helmet`, `cors`, `express-rate-limit`, `cookie-parser`, `axios`.
- **Banco de Dados:** PostgreSQL (`pg`) e `@electric-sql/pglite` (para testes e ambiente local/serverless sem Postgres externo).
- **Integrações:** Twelve Data API (com catálogo demonstrativo inicial).
- **Testes:** `node --test` (testes unitários, de repositório e de integração).
- **Hospedagem e Deploy:** Vercel (frontend Vite com proxy `/api/*` e backend serverless Node.js).

---

## Imagens do Sistema

> Espaços reservados para screenshots reais da aplicação em produção:

- **Tela de Login:** `<!-- ![Tela de Login](docs/screenshots/login.png) -->`
- **Dashboard Principal:** `<!-- ![Dashboard](docs/screenshots/dashboard.png) -->`
- **Monitoramento e Watchlist:** `<!-- ![Monitoramento](docs/screenshots/monitoramento.png) -->`
- **Carteira Virtual Simulada:** `<!-- ![Carteira Virtual](docs/screenshots/carteira.png) -->`

---

## Arquitetura do Projeto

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

## Instalação e Execução Local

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

Principais variáveis em `backend/.env` (use valores próprios e nunca versione o arquivo `.env`):
- `PORT=4000`
- `DATABASE_URL` *(opcional em desenvolvimento; sem Postgres ativo, o sistema usa PGlite local)*
- `JWT_SECRET` e `JWT_REFRESH_SECRET` *(chaves aleatórias distintas com 16+ caracteres)*
- `CORS_ORIGIN=http://localhost:5173`
- `MARKET_API_KEY` *(chave da Twelve Data, opcional para modo demonstração)*

### 3. Configurar e iniciar o Frontend
```bash
cd ../frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`.

---

## Testes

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

Projeto educacional e de portfólio. Sem operações financeiras reais.
