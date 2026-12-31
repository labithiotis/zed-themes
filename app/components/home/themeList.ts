import type { ThemeSummary } from '~/types';

export const orderOptions = {
  relative: 'Relative',
  installs: 'Installs',
  recent: 'Recent',
  bundled: 'Not Included',
} as const;

export type ThemeOrder = keyof typeof orderOptions;

export type HomeSearch = { search?: string; order?: ThemeOrder };

export function parseHomeSearch({ search, order }: Record<string, unknown>): HomeSearch {
  return {
    // The router parses JSON-like values, so a search for "1984" arrives as a number.
    search: search ? String(search) : undefined,
    order: typeof order === 'string' && Object.hasOwn(orderOptions, order) ? (order as ThemeOrder) : undefined,
  };
}

const byText = (a: string, b: string) => (a < b ? -1 : Number(a > b));

const comparators: Record<ThemeOrder, (a: ThemeSummary, b: ThemeSummary) => number> = {
  relative: (a, b) => byText(a.id, b.id),
  installs: (a, b) => (b.installCount ?? 0) - (a.installCount ?? 0),
  recent: (a, b) => b.updatedDate.getTime() - a.updatedDate.getTime(),
  bundled: (a, b) => Number(a.bundled) - Number(b.bundled),
};

export function filterThemes(themes: ThemeSummary[], { search = '', order = 'relative' }: HomeSearch) {
  const term = search.toLowerCase();
  return themes
    .filter(({ name, author }) => name.toLowerCase().includes(term) || author.toLowerCase().includes(term))
    .sort((a, b) => comparators[order](a, b) || byText(a.name, b.name));
}
