import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const languages = {
  csharp: 'C#',
  rust: 'Rust',
  tsx: 'TSX',
};

export type Language = keyof typeof languages;

type LanguageState = {
  language: Language;
  setLanguage: (language: Language) => void;
};

export const useLanguage = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'tsx',
      setLanguage: (language) => set({ language }),
    }),
    { name: 'preview-language' },
  ),
);
