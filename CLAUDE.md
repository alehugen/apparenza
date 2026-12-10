# Apparenza Hub

App interno da Apparenza Farmácia de Manipulação (Curitiba): painéis financeiros, de produção e comerciais, relatórios exportáveis e acesso por papel (admin e operacional).

## Stack

Vue 3 (`<script setup lang="ts">`), TypeScript strict, Vite, Tailwind CSS 4, shadcn-vue, Phosphor Icons, Pinia, Vue Router, Supabase, Vitest e ESLint. Não adicione dependência sem aprovação.

## Comandos

- `npm run dev`: sobe a aplicação (sem `.env`, em modo demonstração)
- `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`: precisam passar antes de qualquer entrega
- O `node_modules` é instalado pelo WSL: rode npm/vitest pelo WSL (`wsl.exe -- bash -lc 'source ~/.nvm/nvm.sh; cd /mnt/c/...; npm ...'`)

## Arquitetura

- DDD modular: `src/modules/<contexto>/` com `domain`, `application`, `infrastructure` e `presentation`. Código comum em `src/shared`, composição em `src/app`.
- Dependência: `presentation -> application -> domain <- infrastructure`.
- `domain` e `application` são TypeScript puro: sem `vue`, `pinia` ou `@supabase/*`.
- Supabase só em `infrastructure`. Stores Pinia chamam casos de uso, nunca o Supabase direto.
- Um módulo só importa outro pelo `index.ts` dele.
- Rotas: toda rota exige login, salvo `meta.public`; `meta.guestOnly` é só para quem não está logado (login); `meta.roles` restringe por papel (admin acessa tudo) e é a única fonte de acesso: menu (`src/app/navigation.ts`) e Home leem dela.

## Dados

- O Supabase guarda usuários e papéis (`user_roles`, claim `user_role` no JWT); relatórios salvos virão depois.
- O grosso dos dados virá de uma integração com o sistema da farmácia, ainda sem documentação. Por isso, modele cada módulo atrás de uma interface de repositório no `domain`.
- Dados reais (planilhas, notas fiscais, nomes de clientes) nunca entram no repositório, nem como fixture de teste.

## Módulos

- `auth`: login por e-mail e senha, sessão, papéis, guard de rotas e página de conta. Sem Supabase configurado, usa contas de demonstração locais.
- `financeiro` (só admin): painel do mês com faturamento, markup (venda ÷ custo de matéria-prima, definido com o cliente), margem líquida (venda − custo − custo fixo − adicional), faturamento por dia, por canal e composição. Agenda de pagamentos (`/financeiro/agenda`): parcelas em aberto geradas pelo sistema ao lançar as notas, só leitura, com vencidas, janelas de 7/30 dias, filial, conta e fornecedor. Dados de demonstração determinísticos até a integração existir.
- `comercial` (admin e operacional): painel do mês com vendas (toda venda não cancelada conta; canceladas aparecem como perda), ticket, recebido/pendente, vendas por dia ou semana, ranking de vendedores com filtro e exportação CSV. Dados de demonstração com vendedores fictícios.
- `producao` (só admin): estoque de insumos no ritmo da produção (consumo pelos últimos 30 dias, cobertura em dias, ruptura/crítico/atenção, lotes vencendo, fórmulas possíveis por setor com o estoque e o insumo que limita) e laboratório por mês (fórmulas por dia, uso da capacidade por setor). Capacidade, mínimo, prazo de reposição e consumo por fórmula da demonstração são suposições a confirmar com o laboratório.

## Regras que valem sempre

- TDD: teste antes da implementação, em `nome.spec.ts` ao lado do arquivo. Bug começa por um teste que o reproduz.
- Design system: UI só com tokens de `src/app/styles/` e componentes de `src/shared/ui`. Nada de cor, fonte ou espaçamento fixo. Detalhes em `docs/design-system.md`.
- Tema: só via `useTheme`; toda tela funciona no claro e no escuro.
- Ícones: só Phosphor.
- Stores: dados carregados com `useResource`/`usePeriodResource` (`shared/composables`), que descartam respostas atrasadas. As stores de dados são descartadas quando o usuário muda (`src/app/pinia.ts`).
- Vazamentos: timer, listener ou observer criado fora do ciclo de vida de um componente precisa de limpeza (`onScopeDispose`, `watchEffect` com `onCleanup`, `import.meta.hot.dispose` nos singletons).
- Telas: filtros em `FilterBar`, exportação em `ExportButton`, resumo em `StatSummary` e tabelas com `TableModel` + `DataTable`. Testes de página usam `src/shared/testing/mountPage.ts`.
- Exportação: todo painel exporta PDF (`exportReportPdf` com um `PdfReport` montado no `*View.ts` do módulo, o mesmo que alimenta a tela) e, quando houver lista, CSV (`toCsv`/`downloadCsv`).
- Gráficos: siga a skill `dataviz` (forma, paleta validada `--chart-*`, tabela como alternativa, nada de eixo duplo). Unovis com imports diretos (`@unovis/vue/components/...`). Dados simulados sempre avisados na tela.
- Banco: toda mudança é uma migration em `supabase/migrations` com RLS e policies, seguida de `database.types.ts` regenerado.
- Nunca faça commit de `.env` ou chaves. O front só usa a chave anon/publishable.
- Texto da interface em português do Brasil.
- Faça só o que foi pedido; problema fora do escopo é relatado, não corrigido de carona.

## Commits

Conventional Commits: `<tipo>(<escopo>): <descrição>`, em inglês, no imperativo, em minúsculas e sem ponto final. O escopo é o módulo ou uma área (`ui`, `theme`, `pwa`, `router`, `supabase`, `deps`, `config`). Um commit por mudança lógica, sempre com os testes passando. Sem `Co-Authored-By`.

## PWA

A aplicação é uma PWA: telas a partir de 360px, caminho de volta visível em toda tela interna (abas da seção, menu ou `PageHeader` com `back`), estado offline tratado com `useOnline`, e nada de cache para requisições do Supabase. Push está planejado para depois.

## Skills

- `/vue-supabase-task`: fluxo completo para executar uma task (entender, planejar, TDD, verificar, commits).
- `/vue-supabase-ddd`: referência completa de stack, arquitetura, design system, temas e PWA.
- `/frontend-design`: direção visual ao criar ou redesenhar telas.
- `/ponytail`: a menor mudança que resolve a task.
