# Design system

A identidade vem do site da Apparenza (apparenza.com.br): vinho, bege e dourado, com títulos em serifa. Toda tela usa só os tokens e componentes abaixo; nada de cor, fonte ou espaçamento fixo em páginas e componentes de módulo.

## Onde fica

| O quê | Arquivo |
|---|---|
| Tokens por tema | `src/app/styles/themes.css` |
| Tokens expostos ao Tailwind, base e utilitários | `src/app/styles/main.css` |
| Temas registrados | `src/shared/composables/themes.ts` |
| Componentes | `src/shared/ui/` |
| Logo e símbolo | `public/brand/` |

## Paleta da marca

| Nome | Hex | Uso |
|---|---|---|
| Vinho | `#641d2e` | Cor primária no claro; barra lateral |
| Vinho escuro | `#43101d` | Texto sobre bege |
| Vinho médio | `#7b3043` | Item ativo da barra lateral; anel de foco no claro |
| Vinho do logo | `#7f1726` | Token `brand` no claro |
| Bege | `#f4ede3` | Superfícies secundárias; texto no escuro |
| Bege claro | `#fbf8f3` | Fundo no claro |
| Dourado | `#c4a15f` | Destaque: indicador do item ativo, primária no escuro |
| Texto | `#392c2f` | Texto principal no claro |

## Tokens semânticos

Use sempre o token semântico, nunca a cor da marca direto:

- `background`, `foreground`: fundo e texto da página.
- `card`, `popover` (+ `-foreground`): superfícies elevadas.
- `primary` (+ `-foreground`): ação principal. Vinho no claro, dourado no escuro.
- `secondary`, `muted`, `accent` (+ `-foreground`): superfícies e textos de apoio.
- `destructive`, `success`, `warning` (+ `-foreground`): estados.
- `border`, `input`, `ring`: bordas, campos e foco.
- `brand`: cor do logo, que vira bege no escuro. `gold`: dourado do tema.
- `sidebar-*`: barra lateral (vinho no claro, quase preta no escuro).
- `chart-1` a `chart-5`: provisórios. Revise com a skill `dataviz` ao criar o primeiro gráfico.

## Tipografia

- Títulos (`h1` a `h3` e a classe `font-heading`): Georgia, como no site.
- Interface e dados: `font-sans`, a fonte do sistema. Sem webfont, o que é bom para a PWA.
- Campos com 16px ou mais no celular, para o iOS não dar zoom.

## Forma e espaço

- `--radius: 0.75rem`. Botões são pílula (`rounded-full`), como no site; cards e listas usam `rounded-2xl`.
- Alvos de toque com no mínimo 44px no celular: botões `h-11`, ícones `size-11` (`md:` reduz para o desktop).
- `pt-safe` e `pb-safe` respeitam notch e barra de gestos.

## Temas

`light` e `dark`, mais a opção `system`. Tudo passa pelo `useTheme` (`theme`, `resolvedTheme`, `themes`, `setTheme`). O tema aplicado vira `data-theme` e a classe `dark` no `<html>`, e a meta `theme-color` acompanha o fundo.

Para criar um tema: registre em `themes.ts`, crie o bloco `[data-theme='<id>']` em `themes.css` e, se for escuro, atualize o script anti-flash do `index.html`.

## Componentes (`src/shared/ui`)

| Componente | Origem | Notas |
|---|---|---|
| `Button` | shadcn-vue | Pílula, altura de toque no celular |
| `Input`, `Label` | shadcn-vue | Input com 44px no celular |
| `Card`, `Badge`, `Alert`, `Separator`, `Skeleton` | shadcn-vue | |
| `DropdownMenu` | shadcn-vue | |
| `ThemeSwitcher` | próprio | Claro, escuro ou sistema (radiogroup do reka-ui) |
| `BrandLogo` | próprio | `variant="full"` ou `"mark"`; a cor vem de `currentColor` (`text-brand`, `text-sidebar-foreground`) |
| `PageHeader` | próprio | Título, descrição e `back` (caminho de volta para telas internas) |
| `OfflineBanner` | próprio | Aviso fixo quando está sem conexão |
| `PwaUpdatePrompt` | próprio | "Nova versão disponível", com Atualizar e Depois |
| `InstallApp` | próprio | Botão de instalar, instrução do iOS ou "já instalado" |

Para adicionar um componente do shadcn-vue: `npx shadcn-vue@latest add <nome>`. Ele vai para `src/shared/ui` e já usa Phosphor.

## Tela de carregamento

O `index.html` mostra o símbolo da marca e uma barra de progresso até a sessão e a primeira rota estarem prontas. As cores dela espelham `themes.css`, porque precisam existir antes do CSS do app carregar.
