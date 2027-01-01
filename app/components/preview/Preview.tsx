import { useRef, useState } from 'react';
import { useTheme } from '~/providers/theme';
import type { AppearanceContent } from '~/themeFamily';
import { cssVarStyleToken, themeStyleToCssVars } from '~/utils/cssVarTokens';
import type { UserPrefs } from '~/utils/userPrefs.server';
import { BackgroundControl } from './BackgroundControl';
import { Breadcrumbs } from './components/Breadcrumbs';
import { Code } from './components/Code';
import { Dock } from './components/Dock';
import { Header } from './components/Header';
import { Status } from './components/Status';
import { Tabs } from './components/Tabs';
import { Terminal } from './components/Terminal';
import { useHighlightedTokens, useUndoRedoShortcuts } from './usePreviewEffects';

import './preview.css';

const defaultBackgrounds = {
  dark: 'https://utfs.io/f/5PidoYyX3mAddkzncB1jmycHZv26oYRqN3rhe9KtalBAEJfL',
  light: 'https://utfs.io/f/5PidoYyX3mAdN89JTyA0mtYuekWvgOGZTfR4zE2Q8cLV5jxX',
};

export function Preview({ userPrefs }: { userPrefs: UserPrefs | null }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const appearance = useTheme()?.appearance ?? 'light';
  const [customBackgrounds, setCustomBackgrounds] = useState<Partial<Record<AppearanceContent, string>>>({
    dark: userPrefs?.bgPreviewImageDark?.url,
    light: userPrefs?.bgPreviewImageLight?.url,
  });
  const customBackground = customBackgrounds[appearance];
  useUndoRedoShortcuts();
  useHighlightedTokens(containerRef);

  return (
    <div
      ref={containerRef}
      id="preview-container"
      className="relative flex w-screen flex-1 overflow-auto p-8 select-none"
      style={{ background: `center / cover no-repeat url(${customBackground ?? defaultBackgrounds[appearance]})` }}
    >
      <Editor />
      <BackgroundControl
        appearance={appearance}
        isCustom={!!customBackground}
        // Resetting clears both images, uploading replaces one.
        onChange={(url) => setCustomBackgrounds((current) => (url ? { ...current, [appearance]: url } : {}))}
      />
    </div>
  );
}

function Editor() {
  const theme = useTheme();
  const isDark = theme?.appearance === 'dark';
  const backgroundAppearance = theme?.style['background.appearance'];
  const opaqueColor = isDark ? '#000' : '#fff';

  return (
    <div
      id="editor"
      className="flex min-h-150 min-w-200 flex-1 flex-col overflow-hidden rounded-lg border"
      style={{
        color: cssVarStyleToken('text', isDark ? '#CCCCCC' : '#21201C'),
        borderColor: cssVarStyleToken('border'),
        backgroundColor: backgroundAppearance === 'opaque' ? opaqueColor : undefined,
        backdropFilter: backgroundAppearance === 'blurred' ? 'blur(20px)' : 'none',
        ...themeStyleToCssVars(theme?.style),
      }}
    >
      <div className="flex flex-1 flex-col overflow-hidden" style={{ backgroundColor: cssVarStyleToken('background') }}>
        <Header />
        <div
          id="editor-body"
          className="flex flex-1 overflow-hidden border-b"
          style={{ borderColor: cssVarStyleToken('border') }}
        >
          <Dock />
          <div
            id="editor-main"
            className="flex flex-1 flex-col overflow-hidden border-l"
            data-token="style.border"
            style={{ borderColor: cssVarStyleToken('border') }}
          >
            <Tabs />
            <Breadcrumbs />
            <Code />
            <Terminal />
          </div>
        </div>
        <Status />
      </div>
    </div>
  );
}
