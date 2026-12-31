import { create } from 'zustand';

const STORAGE_KEY = 'color-scheme';

type ColorScheme = 'dark' | 'light';

// Runs before first paint. The page HTML is cached for everyone, so the scheme can only be resolved in the browser.
export const colorSchemeScript = `(() => {
  let stored;
  try { stored = localStorage.getItem('${STORAGE_KEY}'); } catch {}
  const dark = stored ? stored === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', dark);
})();`;

type ColorSchemeState = {
  colorScheme: ColorScheme;
  setColorScheme: (colorScheme: ColorScheme, options?: { persist: boolean }) => void;
};

export const useColorScheme = create<ColorSchemeState>((set) => ({
  colorScheme: globalThis.document?.documentElement.classList.contains('dark') ? 'dark' : 'light',
  setColorScheme: (colorScheme, { persist } = { persist: true }) => {
    document.documentElement.classList.toggle('dark', colorScheme === 'dark');
    if (persist) localStorage.setItem(STORAGE_KEY, colorScheme);
    set({ colorScheme });
  },
}));

export function followSystemColorScheme() {
  const media = matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    if (localStorage.getItem(STORAGE_KEY)) return;
    useColorScheme.getState().setColorScheme(media.matches ? 'dark' : 'light', { persist: false });
  };
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}
