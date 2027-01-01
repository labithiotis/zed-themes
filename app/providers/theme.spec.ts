import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ThemeStyleContent } from '~/themeFamily';
import { openDraft, openTheme, resumeDraft, startSaving, useThemeStore } from './theme';
import { createThemeFamily } from './themeFamily';

const family = (name: string, style: ThemeStyleContent = {}) =>
  createThemeFamily({ name, themes: [{ name: `${name} Light` }, { name: `${name} Dark`, style }] });

const { getState, temporal } = useThemeStore;
const undo = () => temporal.getState().undo();
const redo = () => temporal.getState().redo();
const variant = (index = 0) => getState().themeFamily?.themes[index];

let stored: Map<string, string>;

beforeEach(() => {
  stored = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
  openTheme(null, family('Blank'));
});

describe('opening', () => {
  it('selects the named variant, or the first one', () => {
    openTheme('nord', family('Nord'), 'Nord Dark');
    expect(getState()).toMatchObject({ themeId: 'nord', isDraft: false, themeIndex: 1 });

    openTheme('nord', family('Nord'), 'Missing');
    expect(getState().themeIndex).toBe(0);
  });

  it('never lets undo reach the theme that was open before', () => {
    openTheme('first', family('First'));
    openTheme('second', family('Second'));
    undo();
    expect(getState()).toMatchObject({ themeId: 'second', themeFamily: { name: 'Second' } });

    getState().setThemeFamilyName('Renamed');
    undo();
    undo();
    expect(getState()).toMatchObject({ themeId: 'second', themeFamily: { name: 'Second' } });

    redo();
    expect(getState().themeFamily?.name).toBe('Renamed');
  });

  it('loads a theme again when it is reopened, unless it has unsaved edits', () => {
    openTheme('nord', family('Old'));
    openTheme('nord', family('New'));
    expect(getState().themeFamily?.name).toBe('New');

    getState().setThemeFamilyName('Unsaved');
    openTheme('nord', family('Newer'));
    expect(getState().themeFamily?.name).toBe('Unsaved');

    expect(startSaving()('nord')).toBe(true);
    openTheme('nord', family('Newer'));
    expect(getState().themeFamily?.name).toBe('Newer');
  });

  it('keeps the selected variant when a theme is loaded again', () => {
    openTheme('nord', family('Nord'), 'Nord Light');
    openTheme('nord', { ...family('Nord'), themes: family('Nord').themes.toReversed() });
    expect(getState().themeIndex).toBe(1);
  });

  it('ignores a save that ends after another theme was opened', () => {
    openTheme('first', family('First'));
    const finishSaving = startSaving();
    openTheme('second', family('Second'));
    expect(finishSaving('first')).toBe(false);

    openTheme('second', family('Newer'));
    expect(getState().themeFamily?.name).toBe('Newer');
  });

  it('keeps edits that are made while a draft is published', () => {
    openDraft(family('Draft'));
    const finishSaving = startSaving();
    getState().setThemeFamilyName('Later');
    finishSaving('new-id');
    openTheme('new-id', family('Draft'));
    expect(getState()).toMatchObject({ themeId: 'new-id', isSaving: false, themeFamily: { name: 'Later' } });

    undo();
    expect(getState().themeFamily?.name).toBe('Draft');
  });

  it('repairs synced themes that miss a style or have empty syntax tokens', () => {
    const themes = [{ name: 'No style' }, { name: 'Null token', style: { syntax: { string: null }, players: [null] } }];
    openTheme('synced', { name: 'Synced', author: '', themes } as never);
    expect([variant(0)?.style, variant(1)?.style]).toEqual([
      { syntax: {}, players: [] },
      { syntax: {}, players: [] },
    ]);

    getState().setThemeIndex(1);
    getState().setThemeSyntaxToken('string', { color: '#555555' });
    expect(variant(1)?.style.syntax?.string?.color).toBe('#555555');
  });

  it('keeps only drafts in the browser', () => {
    openDraft(family('Draft'));
    getState().setThemeFamilyName('My draft');
    openTheme('nord', family('Nord'));
    getState().setThemeFamilyName('Edited');
    resumeDraft();

    expect(getState()).toMatchObject({ themeId: null, isDraft: true, themeFamily: { name: 'My draft' } });
  });

  it('keeps a draft that the browser could not store', () => {
    openDraft(family('Stored'));
    vi.stubGlobal('localStorage', { ...localStorage, setItem: () => expect.fail('Storage is full') });
    getState().setThemeFamilyName('Unstored');
    openTheme('nord', family('Nord'));
    resumeDraft();

    expect(getState()).toMatchObject({ isDraft: true, themeFamily: { name: 'Unstored' } });
  });
});

describe('editing', () => {
  const open = (style?: ThemeStyleContent) => openTheme('id', family('Theme', style), 'Theme Dark');

  it('changes only the selected variant', () => {
    open();
    getState().setThemeName('Night');
    getState().setThemeAppearance('dark');
    getState().setThemeBackgroundAppearance('blurred');
    getState().setThemeStyleToken('editor.background', '#111111');

    expect(variant(1)).toEqual({
      name: 'Night',
      appearance: 'dark',
      style: { 'background.appearance': 'blurred', 'editor.background': '#111111', syntax: {}, players: [] },
    });
    expect(variant(0)?.name).toBe('Theme Light');
  });

  it('creates missing syntax tokens and merges into existing ones', () => {
    open({ syntax: undefined });
    getState().setThemeSyntaxToken('string', { color: '#222222' });
    getState().setThemeSyntaxToken('string', { font_weight: 500 });

    expect(variant(1)?.style.syntax).toEqual({ string: { color: '#222222', font_style: null, font_weight: 500 } });
  });

  it('adds, changes and removes players', () => {
    open({ players: undefined });
    getState().addPlayer();
    getState().addPlayer();
    getState().setThemePlayerToken(1, 'cursor', '#333333');
    getState().removePlayer(0);

    expect(variant(1)?.style.players).toEqual([{ background: 'transparent', cursor: '#333333' }]);
  });

  it('adds a variant based on the selected one', () => {
    open({ text: '#444444' });
    getState().addTheme();

    expect(getState().themeIndex).toBe(2);
    expect(variant(2)).toMatchObject({ name: 'New Theme', style: { text: '#444444' } });
  });
});
