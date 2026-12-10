# Apparenza Hub

App interno da Apparenza Farmácia de Manipulação: indicadores financeiros, produção e vendas em um só lugar, com acesso por papel (admin e operacional). É uma PWA instalável no celular e no computador.

## Rodar

```bash
npm install
npm run dev
```

Sem `.env`, o app abre em **modo demonstração**: o login usa contas de teste locais, listadas na própria tela de login (`admin@demo.apparenza` e `operacional@demo.apparenza`, senha `demo1234`). Nenhum dado real é usado.

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Typecheck e build de produção em `dist/` |
| `npm run preview` | Serve o build (é onde a PWA funciona de verdade) |
| `npm run typecheck` | `vue-tsc` |
| `npm run lint` / `lint:fix` | ESLint, incluindo as regras de camadas |
| `npm run test` / `test:watch` | Vitest |

## Supabase

O Supabase guarda usuários, papéis e, mais adiante, relatórios salvos. Os dados de negócio virão da integração com o sistema da farmácia.

1. Crie o projeto e copie `.env.example` para `.env` com a URL e a chave **anon/publishable** (nunca a `service_role`).
2. Aplique as migrations de `supabase/migrations` (pelo SQL Editor ou com `npx supabase db push`).
3. Em **Authentication > Hooks**, ative o **Customize Access Token** com a função `public.custom_access_token_hook`. É ela que coloca o papel (`user_role`) no JWT.
4. Em **Authentication > Providers > Email**, desligue o cadastro público: os usuários são criados por um admin.
5. Crie os usuários em **Authentication > Users**. Todo usuário novo nasce `operacional`. Para promover o primeiro admin:
   ```sql
   update public.user_roles set role = 'admin'
   where user_id = (select id from auth.users where email = 'email@apparenza.com.br');
   ```
6. Regere os tipos: `npx supabase gen types typescript --project-id <id> > src/shared/infrastructure/supabase/database.types.ts`.

O papel só muda no JWT quando o token é renovado: depois de trocar o papel de alguém, a pessoa precisa sair e entrar de novo.

## Arquitetura

DDD modular com TDD. Cada contexto fica em `src/modules/<contexto>/`, com `domain`, `application`, `infrastructure` e `presentation`. A regra de dependência (`presentation -> application -> domain <- infrastructure`) é verificada pelo ESLint.

```
src/
  app/        composição: main.ts, App.vue, router, layouts, páginas gerais, estilos
  modules/
    auth/        login, sessão, papéis e guard de rotas
    financeiro/  painel financeiro do mês e agenda de pagamentos (só admin), com dados de demonstração
    comercial/   vendas por vendedor, dia e semana, com exportação CSV
    producao/    estoque no ritmo da produção e capacidade do laboratório (só admin)
  shared/     domain (Result, Period, datas), lib (formatos, CSV, PDF), infrastructure (cliente Supabase), ui (design system), composables
docs/design-system.md
supabase/migrations/
```

- Toda rota exige login, exceto as com `meta.public`. `meta.roles` restringe por papel (admin acessa tudo) e decide também o que aparece no menu e na Home.
- O design system está em [docs/design-system.md](docs/design-system.md).

## PWA

- `vite-plugin-pwa` (`generateSW`). Os ícones são gerados no build a partir de `public/favicon.svg` (`pwa-assets.config.ts`).
- Atualização: cada build gera um service worker novo. O app procura versão nova ao abrir, ao voltar para o primeiro plano e a cada hora, e mostra "Nova versão disponível". Nunca recarrega sozinho.
- Offline: a interface abre sem rede. Os dados exigem conexão, e as requisições ao Supabase nunca passam pelo cache do service worker.
- Instalação: em **Conta > Aplicativo**. No iOS aparece a instrução do menu Compartilhar.

### Testar

```bash
npm run build && npm run preview
```

No DevTools: **Application > Manifest** sem erros, **Service Workers** ativo e **Network > Offline**, que deve abrir o app. Faça um segundo build com o preview aberto para ver o aviso de atualização. Para testar o service worker no `dev`: `PWA_DEV=true npm run dev`.

### Hospedagem

Publicado na Vercel pela integração com o GitHub. O `vercel.json` faz o rewrite das rotas para `index.html` e serve `index.html`, `sw.js` e o manifest com `Cache-Control: no-cache`. Sem isso a atualização não chega. Os arquivos de `assets/` têm hash e cache longo.
