import type { ThemeContent, ThemeFamilyContent } from '~/themeFamily';

type Draft = Partial<Omit<ThemeFamilyContent, 'themes'>> & { themes?: Partial<ThemeContent>[] };

const blankTheme: Partial<ThemeContent> = { style: { background: '#7e7e7e', syntax: {}, players: [] } };

export function createThemeFamily({ themes = [blankTheme], ...family }: Draft = {}): ThemeFamilyContent {
  return {
    name: '',
    author: '',
    ...family,
    themes: themes.map((theme) => ({ name: '', appearance: 'light', style: {}, ...theme })),
  };
}
