import update from 'immutability-helper';
import { temporal } from 'zundo';
import { create, type StateCreator } from 'zustand';
import { shallow } from 'zustand/shallow';
import type {
  AppearanceContent,
  HighlightStyleContent,
  PlayerColorContent,
  ThemeContent,
  ThemeFamilyContent,
} from '../themeFamily';
import { createThemeFamily } from './themeFamily';
import type { StyleTokens, SyntaxTokens } from './tokens';

const DRAFT_STORAGE_KEY = '__theme__';

export type State = {
  /** The published theme that is open. Drafts and shared themes have none. */
  themeId: string | null;
  isDraft: boolean;
  themeIndex: number | null;
  themeFamily: ThemeFamilyContent | null;
};

export interface ThemeStore extends State {
  isSaving: boolean;
  setThemeFamilyName: (name: string) => void;
  setThemeIndex: (index: number) => void;
  setThemeName: (name: string) => void;
  setThemeAppearance: (appearance: AppearanceContent) => void;
  setThemeBackgroundAppearance: (appearance: 'opaque' | 'transparent' | 'blurred') => void;
  setThemeStyleToken: (token: StyleTokens, color: unknown) => void;
  setThemeSyntaxToken: (token: SyntaxTokens, content: Partial<HighlightStyleContent>) => void;
  setThemePlayerToken: (index: number, token: keyof PlayerColorContent, color: unknown) => void;
  addPlayer: () => void;
  removePlayer: (index: number) => void;
  addTheme: () => void;
}

const stateCreator: StateCreator<ThemeStore> = (set) => ({
  themeId: null,
  isDraft: false,
  themeIndex: null,
  themeFamily: null,
  isSaving: false,

  setThemeIndex: (index) => set({ themeIndex: index }),

  setThemeFamilyName: (name) =>
    set((state) => {
      if (state.themeFamily === null) return {};
      return {
        themeFamily: update(state.themeFamily, {
          name: { $set: name },
        }),
      };
    }),

  setThemeName: (name) =>
    set((state) => {
      if (state.themeIndex == null || state.themeFamily === null) return {};
      return {
        themeFamily: update(state.themeFamily, {
          themes: {
            [state.themeIndex]: { name: { $set: name } },
          },
        }),
      };
    }),

  setThemeAppearance: (appearance) =>
    set((state) => {
      if (state.themeIndex == null || state.themeFamily === null) return {};
      return {
        themeFamily: update(state.themeFamily, {
          themes: {
            [state.themeIndex]: { appearance: { $set: appearance } },
          },
        }),
      };
    }),

  setThemeBackgroundAppearance: (appearance) =>
    set((state) => {
      if (state.themeIndex == null || state.themeFamily === null) return {};
      return {
        themeFamily: update(state.themeFamily, {
          themes: {
            [state.themeIndex]: {
              style: { 'background.appearance': { $set: appearance } },
            },
          },
        }),
      };
    }),

  setThemeStyleToken: (token, color) =>
    set((state) => {
      if (state.themeIndex == null || state.themeFamily === null) return {};

      return {
        themeFamily: update(state.themeFamily, {
          themes: {
            [state.themeIndex]: {
              style: {
                [token]: { $set: color },
              },
            },
          },
        }),
      };
    }),

  setThemeSyntaxToken: (token, content) =>
    set((state) => {
      if (state.themeIndex == null || state.themeFamily === null) return {};

      // If the theme doesn't have syntax, create it
      let themeFamily = state.themeFamily;
      if (!themeFamily.themes[state.themeIndex]?.style.syntax) {
        themeFamily = update(themeFamily, { themes: { [state.themeIndex]: { style: { syntax: { $set: {} } } } } });
      }

      // If the syntax token doesn't exist, create it
      let syntax = {};
      const currentSyntax = themeFamily.themes[state.themeIndex]?.style.syntax;
      const syntaxPresent = !!currentSyntax && Object.hasOwn(currentSyntax, token);

      if (syntaxPresent) {
        syntax = { [token]: { $merge: content } };
      } else {
        syntax = {
          $merge: { [token]: { color: null, font_style: null, font_weight: null, ...content } },
        };
      }

      return {
        themeFamily: update(themeFamily, {
          themes: {
            [state.themeIndex]: { style: { syntax } },
          },
        }),
      };
    }),

  setThemePlayerToken: (index, token, color) =>
    set((state) => {
      if (state.themeIndex == null || state.themeFamily === null) return {};
      return {
        themeFamily: update(state.themeFamily, {
          themes: {
            [state.themeIndex]: {
              style: {
                players: {
                  [index]: { [token]: { $set: color } },
                },
              },
            },
          },
        }),
      };
    }),

  addPlayer: () =>
    set((state) => {
      if (state.themeIndex == null || state.themeFamily === null) return {};

      // If the theme doesn't have players, create it
      let themeFamily = state.themeFamily;
      if (!themeFamily.themes[state.themeIndex]?.style.players) {
        themeFamily = update(themeFamily, { themes: { [state.themeIndex]: { style: { players: { $set: [] } } } } });
      }

      return {
        themeFamily: update(themeFamily, {
          themes: {
            [state.themeIndex]: {
              style: {
                players: {
                  $push: [{ background: 'transparent' }],
                },
              },
            },
          },
        }),
      };
    }),

  removePlayer: (index) =>
    set((state) => {
      if (state.themeIndex == null || state.themeFamily === null) return {};
      return {
        themeFamily: update(state.themeFamily, {
          themes: {
            [state.themeIndex]: {
              style: {
                players: {
                  $splice: [[index, 1]],
                },
              },
            },
          },
        }),
      };
    }),

  addTheme: () =>
    set((state) => {
      if (state.themeFamily === null || state.themeIndex === null) return {};
      return {
        themeIndex: state.themeFamily.themes.length,
        themeFamily: update(state.themeFamily, {
          themes: {
            $push: [
              {
                name: 'New Theme',
                appearance: state.themeFamily.themes[state.themeIndex]?.appearance ?? 'light',
                style: state.themeFamily.themes[state.themeIndex]?.style ?? {},
              } as ThemeContent,
            ],
          },
        }),
      };
    }),
});

// Undo only covers edits. Which theme is open never belongs to its history.
const editsOnly = ({ themeIndex, themeFamily }: ThemeStore) => ({ themeIndex, themeFamily });

export const useThemeStore = create<ThemeStore>()(
  temporal(stateCreator, { limit: 500, partialize: editsOnly, equality: shallow }),
);

/** Synced themes can miss parts that Zed does without, but the editor does not. */
function complete(family: ThemeFamilyContent): ThemeFamilyContent {
  const themes = family.themes.map((theme) => {
    const syntax = Object.entries(theme.style?.syntax ?? {}).filter(([, token]) => token);
    const players = Array.isArray(theme.style?.players) ? theme.style.players.filter(Boolean) : [];
    return { ...theme, style: { ...theme.style, syntax: Object.fromEntries(syntax), players } };
  });
  return { ...family, themes };
}

// Anything else in the store is an unsaved edit.
let savedFamily: ThemeFamilyContent | null = null;
let session = 0;

function open(state: State & { themeFamily: ThemeFamilyContent }) {
  session += 1;
  savedFamily = complete(state.themeFamily);
  useThemeStore.setState({ ...state, themeFamily: savedFamily });
  // Otherwise undo would bring back the previous theme, and publishing would save it over this one.
  useThemeStore.temporal.getState().clear();
}

/** Opens a published theme, or a shared one, which has no id. Coming back to a theme keeps its unsaved edits. */
export function openTheme(themeId: string | null, themeFamily: ThemeFamilyContent, themeName?: string) {
  const current = useThemeStore.getState();
  const isOpen = themeId !== null && current.themeId === themeId;
  if (isOpen && current.themeFamily !== savedFamily) return;

  const selected = themeName ?? (isOpen ? currentTheme(current)?.name : undefined);
  const themeIndex = themeFamily.themes.findIndex(({ name }) => name === selected);
  open({ themeId, isDraft: false, themeFamily, themeIndex: Math.max(themeIndex, 0) });
}

/**
 * Call before publishing, and the returned function when that ends, with the theme's id if it worked. Returns whether
 * the theme is still open. Edits made in the meantime stay, and count as unsaved.
 */
export function startSaving() {
  const { themeFamily } = useThemeStore.getState();
  const startedIn = session;
  useThemeStore.setState({ isSaving: true });

  return (themeId?: string) => {
    useThemeStore.setState({ isSaving: false });
    if (!themeId || session !== startedIn) return false;
    savedFamily = themeFamily;
    useThemeStore.setState({ themeId, isDraft: false });
    return true;
  };
}

/** Opens a new draft, replacing the one kept in the browser. */
export function openDraft(themeFamily: ThemeFamilyContent, themeIndex = 0) {
  open({ themeId: null, isDraft: true, themeFamily, themeIndex });
}

// The latest draft, if the browser could not store it.
let unstoredDraft: ThemeFamilyContent | null = null;

/** Goes back to the draft kept in the browser, or starts an empty one. */
export function resumeDraft() {
  if (!useThemeStore.getState().isDraft) openDraft(unstoredDraft ?? readDraft() ?? createThemeFamily());
}

function readDraft() {
  try {
    // Not checked against the schema: a draft based on a synced theme can break it, and would be lost.
    const draft: ThemeFamilyContent | null = JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY) ?? 'null');
    if (draft?.themes?.length && draft.themes.every(Boolean)) return draft;
  } catch {
    // An unreadable draft is treated the same as no draft.
  }
}

useThemeStore.subscribe(({ isDraft, themeFamily }) => {
  if (!isDraft || !themeFamily) return;
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(themeFamily));
    unstoredDraft = null;
  } catch {
    unstoredDraft = themeFamily;
  }
});

export const useTheme = () => {
  const themeIndex = useThemeStore((s) => s.themeIndex);
  const themeFamily = useThemeStore((s) => s.themeFamily);

  if (themeIndex === null || themeFamily === null) {
    return undefined;
  }

  return themeFamily.themes[themeIndex];
};

export const currentTheme = (s: State) =>
  typeof s.themeIndex === 'number' ? s.themeFamily?.themes?.[s.themeIndex] : undefined;
