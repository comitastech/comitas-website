/**
 * Site-wide settings. User-facing strings follow docs/copy.md (pt-BR).
 */
export const site = {
  name: "Comitas",
  locale: "pt-BR",
  country: "Brasil",
  heroLead:
    "Construímos sistemas e agentes de IA junto com quem toca o negócio.",
  /** Section anchors, in page order. Targets arrive with the section PRs. */
  nav: [
    { label: "Como trabalhamos", href: "/#como-trabalhamos" },
    { label: "O que fazemos", href: "/#o-que-fazemos" },
  ],
  /** Header links: the footer links plus the closing call to action. */
  headerNav: [
    { label: "Como trabalhamos", href: "/#como-trabalhamos" },
    { label: "O que fazemos", href: "/#o-que-fazemos" },
    { label: "Contato", href: "/#contato" },
  ],
} as const;

/** Where contact buttons point. */
export const contactHref: string = "/#contato";
