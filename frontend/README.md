# DataPulse Finance - Frontend

## Apresentação
Frontend da plataforma DataPulse Finance - interface moderna e responsiva para monitoramento e análise financeira.

## Tecnologias
- React ^18.0.0
- Vite ^5.0.0
- Tailwind CSS ^3.4.0
- Recharts ^2.12.0
- Framer Motion ^11.0.0
- Lucide React para ícones
- Axios para requisições HTTP

## Rotas Aplicação
- `/` - Dashboard
- `/monitoramento` - Monitoramento de ativos
- `/carteira` - Carteira virtual simulada
- `/historico` - Histórico de sincronizações
- `/configuracoes` - Configurações do usuário

## Design System
Componentes reutilizáveis:
- `Button`, `Input`, `Select`, `Card`, `Modal`
- `DataTable`, `KPIGrid`, `ChartsGrid`
- `Badge`, `Skeleton`, `Toast`, `Tooltip`

- Cores: grafite profundo, preto azulado, verde esmeralda, vermelho sofisticado
- Tipografia: Inter + IBM Plex Mono (para números/cotações)
- Responsividade real quebra em 540px, 820px, 1120px

## API Backend
Comunica via `http://localhost:4000/api`
- Autenticação via JWT (access token + refresh token em cookie)
- Endpoints de mercado, carteira, monitoramento

## Desenvolvimento
- `npm run dev` - Iniciar Vite dev server
- `npm run build` - Build para produção
- `npm test` - Executar testes

## Responsividade
- Mobile-first approach
- Quebra de layout em: 540px, 820px, 1120px
- Sidebar colapsível em mobile
- Tabela horizontal scrolling em mobile

