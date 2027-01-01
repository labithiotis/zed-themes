import type { AppearanceContent } from './themeFamily';

export type ThemeVariant = {
  name: string;
  appearance: AppearanceContent;
  background: string | null;
};

export type ThemeSummary = {
  id: string;
  name: string;
  author: string;
  updatedDate: Date;
  versionHash: string;
  bundled: boolean;
  repoUrl: string | null;
  repoStars: number | null;
  installCount: number | null;
  variants: ThemeVariant[];
};
