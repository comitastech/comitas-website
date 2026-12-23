# Comitas · Atlas, proposta visual para a home

Esta proposta usa o acervo de gravuras da Comitas como referência para as ilustrações de engenharia. A marca com Λ e o rodapé em camadas continuam na página.

- **Tipografia.** Geist nos títulos, subtítulos e corpo. Cada título mantém o mesmo peso e estilo do início ao fim. Geist Mono nas legendas, nos botões e nos nomes das seções, sem traços ou números nos rótulos. Fontes locais sob licença OFL.
- **Cores.** Papel `#F8F7F2`, tinta `#1C1C19`, linhas `#D6D4CB`, acento `#EF5026` em detalhes gráficos, texto de interação `#A53516`. Método sobre `#20211E`, contato sobre `#EDECE5`. Confirmação com visto `#4F7A3A` e texto `#344A2E`.
- **Composição.** Conteúdo até 1560 px. A abertura une uma gravura original de aqueduto gerada para esta versão e um SVG desenhado sobre ela. A primeira rolagem mantém a abertura no lugar por um trecho curto enquanto os arcos aparecem em perspectiva. Ao voltar ao topo, a gravura reaparece. No celular, a arte ocupa a largura abaixo da chamada.
- **Soluções.** Quatro exemplos selecionáveis com ilustrações próprias em SVG. No teclado, as setas alternam o serviço. No celular, os quatro controles ficam acima do exemplo.
- **Método e contato.** O capitel do acervo passa para o capítulo escuro. Perguntas em elementos nativos expansíveis. O formulário mantém linhas, erros e confirmação, agora ao lado da chamada.
- **Movimento.** Preservar a hachura dos botões e o foco visível. Com redução de movimento ou sem JavaScript, a gravura fica estática e a página rola desde o início.

---

## Arquivo da direção anterior (v1, 2026-11-27)

Base para o design e o desenvolvimento do site. A copy está em `docs/copy.md`.

## Referências
- **Principal: [factory.com](https://factory.com/)** — minimalismo claro, muito espaço, títulos em caixa alta, labels e botões em fonte mono, footer como caixa escura flutuante.
- **Secundária: [makingsoftware.com](https://www.makingsoftware.com/)** — ilustrações técnicas (vista explodida, "por dentro" das coisas), legendas no estilo `FIG_ 001 [ ... ]`.
- Usamos as referências como direção. **Não copiamos ilustrações, logos nem textos** delas.

## Princípios
1. **Claro e minimalista.** Fundo quase branco, texto quase preto, cinzas quentes. A tipografia faz o trabalho.
2. **Espaço generoso.** Pouca coisa por tela; seções respiram.
3. **Ofício.** Detalhes que lembram trabalho manual e precisão: réguas, marcas de medida, cotas, numeração de figuras, linhas finas de 1px.
4. **Sem enfeite genérico.** Nada de foto de banco de imagem, gradiente, ícone 3D ou ilustração de "pessoas felizes no notebook".

## Tipografia
| Papel | Fonte | Uso |
|---|---|---|
| Texto e títulos | **Geist** (Vercel, licença OFL, grátis) | corpo, títulos |
| Labels e botões | **Geist Mono** (OFL, grátis) | botões, labels de seção, legendas, navegação |
| Detalhe (opcional) | **Departure Mono** (OFL, grátis) | números e legendas `FIG_` em pontos isolados |

- **H1:** Geist 500, caixa alta, `letter-spacing: -0.04em`, `line-height: 1`, ~48–56px no desktop.
- **H2:** Geist 400, `letter-spacing: -0.025em`, ~36–44px.
- **Corpo:** Geist 400, 16–18px, `line-height: 1.5`.
- **Labels/botões:** Geist Mono 400, caixa alta, 12–13px, `letter-spacing: -0.02em`.
- Labels de seção no formato `[ 01 ] COMO TRABALHAMOS`.

## Cores (variáveis CSS)
```css
:root {
  --color-bg: #F9F9F9;          /* fundo */
  --color-surface: #FFFFFF;     /* cartões, se houver */
  --color-fg: #020202;          /* texto principal */
  --color-fg-muted: #5C5855;    /* texto secundário (passa contraste AA) */
  --color-fg-subtle: #8A8380;   /* só para textos grandes ou decorativos */
  --color-border: #B8B3B0;      /* bordas de botão, linhas */
  --color-line: #EEEEEE;        /* divisores leves */
  --color-inverse: #101010;     /* footer, botão primário */
  --color-on-inverse: #F9F9F9;
  --color-layer-back: #3D3A39;  /* camada de trás da logo no footer */
  --color-layer-front: #E9E6E2; /* camada da frente da logo no footer (off-white quente, diferente do fundo) */
  --color-success: #4F7A3A;     /* ícone de confirmação, verde oliva sobre pedra */
  --color-success-label: #344A2E; /* rótulo de confirmação, verde musgo escuro */
  --color-accent: #FF4F00;      /* PROVISÓRIO — testar outras opções */
}
```
- **Accent provisório:** laranja "de ferramenta" (#FF4F00), que conversa com a ideia de ofício. Alternativas para testar: azul elétrico (#2F4BFF) e verde oliva (#5B6B2F). Trocar só a variável.
- Accent com parcimônia: um detalhe por tela (um sublinhado, um número, um ponto), nunca em blocos grandes.
- **Atenção:** `#8A8380` sobre `#F9F9F9` não passa contraste para texto pequeno (≈3,5:1). Para texto pequeno, usar `--color-fg-muted`.

## Botões
- Altura 32px, `padding: 0 14px`, `border-radius: 3px`, Geist Mono caixa alta.
- **Primário:** fundo `--color-inverse`, texto `--color-on-inverse`. Ex.: `CONVERSAR NO WHATSAPP`.
- **Secundário:** fundo `--color-bg`, borda 1px `--color-border`, texto `--color-fg`.

## Layout
- Largura máxima 1440px, grid de 12 colunas, gutter 24px.
- Seções com ~96px de respiro vertical no desktop (~64px no celular).
- Hero alinhado à esquerda, título grande, linha de apoio curta, um botão primário.
- **Rodapé da home:** fundo `--color-inverse` de ponta a ponta, com cantos retos e até a base da página. Um vão claro de 48 px no desktop e 24 px no celular separa a chamada de pedra do rodapé. Links, linha legal e logo seguem as margens e a largura máxima do site. A logo mantém as 3 camadas (`--color-layer-back`, `--color-fg-subtle`, `--color-layer-front`) e o corte na base do rodapé. Granulado sutil e estático sobre o fundo.
- No fim da rolagem em telas menores, o fundo base da home acompanha o rodapé em navegadores compatíveis. A página continua pintada de claro até o rodapé. A cor da área ao redor da barra inferior depende do navegador.

## Ilustrações e detalhes de ofício
- Estilo **desenho técnico**: linhas de 1px em `--color-fg`, sem preenchimento ou com cinza leve, vistas explodidas e cortes.
- Legendas no formato `FIG_ 01 [ conversa ]`, em mono.
- Réguas e marcas de medida nas bordas de seções ou atrás de títulos.
- Ideias para o site (fazemos nossas próprias, em SVG):
  - **Hero:** vista explodida de um "sistema" em camadas (interface, regras, dados, agente de IA).
  - **Como trabalhamos:** quatro figuras numeradas, `FIG_ 01` a `FIG_ 04` (Conversa, Desenho, Construção, Evolução).
- As ilustrações fazem parte da primeira versão, não são extra. Qualidade antes de prazo.

## Movimento e microinterações
O cuidado com interação é parte da identidade, não acabamento. Cada elemento clicável tem estados pensados.

**Referência:** os botões da Factory. No hover, as cores invertem em 150ms e surge, com um fade de 100ms, uma textura de linhas diagonais finas que desliza devagar e sem parar enquanto o cursor está em cima.

**Nossa versão (mesma ideia, linguagem própria):**
- **Botões:** inversão de cor em 150ms (`cubic-bezier(0.4, 0, 0.2, 1)`) + **hachura de corte**, a convenção de desenho técnico para áreas cortadas: linhas a 45°, 1px, deslizando lentamente. Liga direto com o tema de ofício.
- **Ícone de seta** nos botões que levam a outro lugar: desloca alguns pixels no hover.
- **Links de texto:** sublinhado que se desenha da esquerda para a direita.
- **Estados obrigatórios** em todo elemento clicável: repouso, hover, foco (visível no teclado, mesmo tratamento do hover), pressionado e desabilitado.

**Na página:**
- Entrada de seções ao rolar: fade + deslocamento curto (8–16px), uma vez só, sem exagero.
- Réguas e marcas de medida que se "desenham" ao entrar na tela (traço animado).
- Ilustrações técnicas com montagem em camadas (a vista explodida se abre ao rolar).
- Legendas `FIG_` e números com efeito de digitação curto, em mono.

**Regras:**
- Durações curtas: 100–200ms em interações, até ~600ms em entradas de seção.
- Respeitar `prefers-reduced-motion`: sem deslocamentos nem loops, só troca de cor.
- Animar só `transform`, `opacity` e cores (performance).

## Fora do escopo agora
- Logo definitivo (por enquanto, "COMITAS" em Geist 500 caixa alta).
- Página Sobre.
