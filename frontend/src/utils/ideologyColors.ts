/**
 * Par de cores (base + pastel) de cada categoria do espectro. Ver
 * docs/nova-identidade/12axes-identidade-visual.md §5.
 */
export interface IdeologyColor {
  key: IdeologyColorKey;
  base: string;
  bg: string;
}

export type IdeologyColorKey =
  | 'esq-radical'
  | 'esquerda'
  | 'centro'
  | 'direita'
  | 'ext-direita'
  | 'terceira'
  | 'libertario'
  | 'anarquismo';

const PALETTE: Record<IdeologyColorKey, IdeologyColor> = {
  'esq-radical': { key: 'esq-radical', base: '#EF6B6B', bg: 'rgba(239, 107, 107, 0.14)' },
  esquerda: { key: 'esquerda', base: '#34D399', bg: 'rgba(52, 211, 153, 0.14)' },
  centro: { key: 'centro', base: '#94A3B8', bg: 'rgba(148, 163, 184, 0.13)' },
  direita: { key: 'direita', base: '#38BDF8', bg: 'rgba(56, 189, 248, 0.14)' },
  'ext-direita': { key: 'ext-direita', base: '#6366F1', bg: 'rgba(99, 102, 241, 0.14)' },
  terceira: { key: 'terceira', base: '#C084FC', bg: 'rgba(192, 132, 252, 0.14)' },
  libertario: { key: 'libertario', base: '#F5B951', bg: 'rgba(245, 185, 81, 0.14)' },
  anarquismo: { key: 'anarquismo', base: '#E2E8F0', bg: 'rgba(226, 232, 240, 0.11)' }
};

// Nomes de categoria vindos da API (PT, EN e ES) e ids do espectro da home.
const ALIASES: Record<string, IdeologyColorKey> = {
  'esquerda radical': 'esq-radical',
  'radical left': 'esq-radical',
  'izquierda radical': 'esq-radical',
  izquierda: 'esquerda',
  derecha: 'direita',
  'extrema derecha': 'ext-direita',
  'tercera posición': 'terceira',
  'radikale linke': 'esq-radical',
  linke: 'esquerda',
  mitte: 'centro',
  rechte: 'direita',
  'extreme rechte': 'ext-direita',
  'dritte position': 'terceira',
  'sinistra radicale': 'esq-radical',
  sinistra: 'esquerda',
  destra: 'direita',
  'estrema destra': 'ext-direita',
  'terza posizione': 'terceira',
  'радикальные левые': 'esq-radical',
  левые: 'esquerda',
  центр: 'centro',
  правые: 'direita',
  'крайне правые': 'ext-direita',
  'третья позиция': 'terceira',
  либертарианцы: 'libertario',
  анархисты: 'anarquismo',
  'gauche radicale': 'esq-radical',
  gauche: 'esquerda',
  centre: 'centro',
  droite: 'direita',
  'extrême droite': 'ext-direita',
  'troisième position': 'terceira',
  libertarien: 'libertario',
  anarchiste: 'anarquismo',
  anarchico: 'anarquismo',
  libertär: 'libertario',
  anarchistisch: 'anarquismo',
  libertario: 'libertario',
  anarquista: 'anarquismo',
  'left-radical': 'esq-radical',
  esquerda: 'esquerda',
  left: 'esquerda',
  centro: 'centro',
  center: 'centro',
  direita: 'direita',
  right: 'direita',
  'extrema direita': 'ext-direita',
  'far-right': 'ext-direita',
  'right-extreme': 'ext-direita',
  'terceira posição': 'terceira',
  'third position': 'terceira',
  'third-position': 'terceira',
  libertário: 'libertario',
  libertarian: 'libertario',
  anarquismo: 'anarquismo',
  anarchist: 'anarquismo'
};

export const SPECTRUM_ORDER: IdeologyColor[] = [
  PALETTE['esq-radical'],
  PALETTE.esquerda,
  PALETTE.centro,
  PALETTE.direita,
  PALETTE['ext-direita'],
  PALETTE.terceira,
  PALETTE.libertario,
  PALETTE.anarquismo
];

/** Cor de uma categoria pela chave interna (sem passar pelos nomes vindos da API). */
export function ideologyColorByKey(key: IdeologyColorKey): IdeologyColor {
  return PALETTE[key];
}

export function resolveIdeologyColor(category: string): IdeologyColor {
  return PALETTE[ALIASES[category.trim().toLowerCase()] ?? 'centro'];
}

/** Variáveis CSS que os componentes editoriais leem (--cat/--cat-bg ou --c/--cb), ligadas aos tokens Obsidian. */
export function catStyle(category: string): Record<string, string> {
  const color = resolveIdeologyColor(category);
  return { '--cat': `var(--i-${color.key}, ${color.base})`, '--cat-bg': `var(--i-${color.key}-bg, ${color.bg})` };
}

export function localCatStyle(category: string): Record<string, string> {
  const color = resolveIdeologyColor(category);
  return { '--c': `var(--i-${color.key}, ${color.base})`, '--cb': `var(--i-${color.key}-bg, ${color.bg})` };
}
