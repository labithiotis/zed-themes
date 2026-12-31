import { describe, expect, it } from 'vitest';
import type { ThemeSummary } from '~/types';
import { filterThemes, parseHomeSearch } from './themeList';

const theme = (summary: Partial<ThemeSummary>): ThemeSummary => ({
  id: 'id',
  name: 'Theme',
  author: 'Someone',
  updatedDate: new Date(0),
  versionHash: '1',
  bundled: true,
  repoUrl: null,
  repoStars: null,
  installCount: null,
  variants: [],
  ...summary,
});

const themes = [
  theme({ id: 'b', name: 'Beta', author: 'Ann', installCount: 5, updatedDate: new Date(3) }),
  theme({ id: 'a', name: 'Alpha', author: 'Bob', installCount: null, updatedDate: new Date(2) }),
  theme({ id: 'c', name: 'Gamma', author: 'Cat', installCount: 9, updatedDate: new Date(1), bundled: false }),
];

const ids = (search: Parameters<typeof filterThemes>[1]) => filterThemes(themes, search).map(({ id }) => id);

describe('filterThemes', () => {
  it('matches name or author, ignoring case', () => {
    expect(ids({ search: 'ALPH' })).toEqual(['a']);
    expect(ids({ search: 'cat' })).toEqual(['c']);
    expect(ids({ search: 'nothing' })).toEqual([]);
  });

  it('orders themes', () => {
    expect(ids({})).toEqual(['a', 'b', 'c']);
    expect(ids({ order: 'installs' })).toEqual(['c', 'b', 'a']);
    expect(ids({ order: 'recent' })).toEqual(['b', 'a', 'c']);
    expect(ids({ order: 'bundled' })).toEqual(['c', 'a', 'b']);
  });
});

describe('parseHomeSearch', () => {
  it('keeps numeric searches and drops unknown orders', () => {
    expect(parseHomeSearch({ search: 1984, order: 'toString' })).toEqual({ search: '1984', order: undefined });
  });
});
