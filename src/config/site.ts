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
  /** Header section links; the contact button is rendered separately. */
  headerNav: [
    { label: "Como trabalhamos", href: "/#como-trabalhamos" },
    { label: "O que fazemos", href: "/#o-que-fazemos" },
  ],
} as const;

/** Where contact buttons point. */
export const contactHref: string = "/#contato";
