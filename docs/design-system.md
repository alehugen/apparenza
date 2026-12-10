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
- `chart-1` a `chart-4`: paleta categórica dos gráficos (abaixo). `chart-5` e `chart-muted`: cinzas de "Outros" e contexto. `chart-label`: texto dentro das barras.

## Gráficos

Siga a skill `dataviz`: a forma vem antes da cor, e cada gráfico tem a alternativa "Ver como tabela".

Paleta categórica, validada com o `validate_palette.js` da skill contra `--card` e `--background` nos dois temas. Ela passa banda de luminosidade, croma, separação para daltonismo (adjacentes) e contraste de 3:1. A ordem é fixa: não reordene nem acrescente cor sem revalidar.

| Slot | Matiz | Claro | Escuro |
|---|---|---|---|
| `chart-1` | vinho | `#a02d47` | `#d05a6e` |
| `chart-2` | ocre | `#b6770b` | `#c8942d` |
| `chart-3` | verde-azulado | `#008a74` | `#1aa598` |
| `chart-4` | azul ardósia | `#3e5fad` | `#5f83d4` |

- Série única (ex.: faturamento por dia, barras ranqueadas) usa só `chart-1`.
- Texto dentro de faixas coloridas é `chart-label` (branco: o APCA ganha em todos os slots, nos dois temas).
- Texto e números nunca usam a cor da série; usam `foreground`/`muted-foreground`.
- Barras: no máximo 24px de espessura, ponta arredondada `rounded-mark` (4px), base reta, 2px de espaço entre partes.
- Ao recarregar dados, o painel anterior fica esmaecido; skeleton só na primeira carga.

## Relatórios em PDF

`shared/lib/pdf` desenha o relatório em vetor com jsPDF, carregado só no clique em "Exportar PDF". O PDF é sempre no tema claro: `renderReport.ts` repete os hex dos gráficos e do texto de `themes.css` (mantenha iguais) e usa equivalentes sólidos para bordas e fundos que no tema são transparências. Cada módulo monta um `PdfReport` (indicadores, colunas, barras, barra segmentada e tabelas) a partir das mesmas funções que alimentam a tela. Dados simulados saem com o aviso de demonstração.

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
| `Card`, `Badge`, `Alert`, `Skeleton` | shadcn-vue | |
| `ThemeSwitcher` | próprio | Claro, escuro ou sistema (radiogroup do reka-ui) |
| `BrandLogo` | próprio | `variant="full"` ou `"mark"`; a cor vem de `currentColor` (`text-brand`, `text-sidebar-foreground`) |
| `PageHeader` | próprio | Título, descrição e `back` (caminho de volta para telas internas) |
| `OfflineBanner` | próprio | Aviso fixo quando está sem conexão |
| `PwaUpdatePrompt` | próprio | "Nova versão disponível", com Atualizar e Depois |
| `InstallApp` | próprio | Botão de instalar, instrução do iOS ou "já instalado" |
| `Tooltip` | shadcn-vue | Precisa de um `TooltipProvider` acima (o layout e os gráficos já têm) |
| `PageSkeleton` | próprio | Skeleton de página, mostrado quando a navegação passa de 150ms |
| `StatTile` | próprio | Indicador: rótulo, valor, legenda e variação (`higherIsBetter` define a cor); `hero` para o número principal da tela |
| `ChartCard` | próprio | Card de gráfico com título, a alternância "Ver como tabela" (slot `table`) e ações no cabeçalho (slot `actions`) |
| `RankedBars` | próprio | Barras horizontais ranqueadas, série única, valor na ponta e detalhe no tooltip; `highlight` faz a ênfase (um em vinho, o resto em cinza) e `selectable` torna as linhas clicáveis |
| `ColumnChart` | próprio (Unovis) | Colunas de série única com tooltip; recebe os pontos já com os textos (`ColumnDatum`) |
| `PeriodPicker` | próprio | Mês de referência com anterior/próximo; não passa do mês atual |
| `MeterList` | próprio | Medidores (razão contra um limite): nome, barra, número e severidade com cor, ícone e texto |
| `PageTabs` | próprio | Abas das seções de um módulo (ex.: Painel e Agenda no Financeiro) |
| `Select`, `ToggleGroup` | shadcn-vue | Com altura de toque no celular; o `ToggleGroup` serve para alternar a visão de um gráfico (ex.: dia/semana) |
| `SegmentedBar` | próprio | Barra segmentada alta (parte do todo, até 6 partes) com legenda, que se ajusta à largura do card |
| `FilterBar` | próprio | Linha de filtros que gruda no topo ao rolar (no celular, abaixo do cabeçalho, com rolagem lateral) |
| `FilterSelect` | próprio | Select de filtro com a opção "todos" (`null`) |
| `ExportButton` | próprio | Exportar PDF ou CSV com estado de geração e de falha ("Tentar de novo") |
| `StatSummary` | próprio | Bloco de resumo: o primeiro indicador em destaque e os demais ao lado |
| `DataTable` | próprio | Tabela de um `TableModel` (`shared/lib/table.ts`), o mesmo modelo das tabelas do PDF |
| `LoadError`, `DemoBadge`, `DashboardSkeleton` | próprios | Falha com "Tentar de novo", selo de dados de demonstração e esqueleto da primeira carga de um painel |

Para adicionar um componente do shadcn-vue: `npx shadcn-vue@latest add <nome>`. Ele vai para `src/shared/ui` e já usa Phosphor.

## Movimento

- Curva padrão `ease-soft`. Animações de entrada vêm do `tw-animate-css` (`animate-in fade-in slide-in-from-bottom-2`...).
- Uma entrada orquestrada por tela (login e início); o resto responde à ação do usuário (hover, clique, troca de página).
- Troca de página com a transição `page`; troca de tema com View Transitions.
- `prefers-reduced-motion` desliga tudo isso (main.css).

## Tela de carregamento

O `index.html` mostra o símbolo da marca e uma barra de progresso até a sessão e a primeira rota estarem prontas. As cores dela espelham `themes.css`, porque precisam existir antes do CSS do app carregar.
