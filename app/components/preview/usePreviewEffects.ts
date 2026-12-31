import { type RefObject, useEffect } from 'react';
import { useThemeStore } from '~/providers/theme';
import { getTokenDataAttribute, useTokenHighlight } from '~/providers/tokenHighlight';

const HIGHLIGHT_CLASS = 'token-highlighted';

export function useUndoRedoShortcuts() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      const { undo, redo } = useThemeStore.temporal.getState();

      // Shift makes the key an upper case letter on Windows and Linux.
      const key = event.key.toLowerCase();

      if (key === 'y' || (key === 'z' && event.shiftKey)) redo();
      else if (key === 'z') undo();
      else return;
      event.preventDefault();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);
}

/** Highlights the parts of the preview that use the token hovered in the sidebar. */
export function useHighlightedTokens(containerRef: RefObject<HTMLElement | null>) {
  const { highlightedToken } = useTokenHighlight();
  const token = getTokenDataAttribute(highlightedToken);

  useEffect(() => {
    const elements = token ? (containerRef.current?.querySelectorAll(`[data-token="${token}"]`) ?? []) : [];
    for (const element of elements) element.classList.add(HIGHLIGHT_CLASS);
    return () => {
      for (const element of elements) element.classList.remove(HIGHLIGHT_CLASS);
    };
  }, [token, containerRef]);
}
