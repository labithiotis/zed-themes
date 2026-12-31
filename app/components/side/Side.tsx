import { useMemo } from 'react';
import { useTheme, useThemeStore } from '~/providers/theme';
import { type StyleTokens, type SyntaxTokens, syntaxTokens } from '~/providers/tokens';
import type { HighlightStyleContent } from '~/themeFamily';
import { debounce } from '~/utils/debounce';
import { CarbonAds } from '../CarbonAds';
import { Button } from '../ui/button';
import { Player } from './Player';
import { Section } from './Section';
import { SideFooter } from './SideFooter';
import { SideHeader } from './SideHeader';
import { sections } from './sections';
import { Token } from './Token';

export function Side({ edit }: { edit: boolean }) {
  return (
    <div className="flex h-full w-96 flex-col overflow-hidden border-r border-zinc-300 bg-zinc-100 dark:border-neutral-600 dark:bg-neutral-800">
      <SideHeader edit={edit} />
      <div className="flex flex-1 flex-col divide-y divide-neutral-300 overflow-y-auto dark:divide-neutral-700">
        <StyleSections edit={edit} />
        <SyntaxSection edit={edit} />
        <PlayersSection edit={edit} />
        <div className="flex flex-1 flex-col justify-end pt-6 pb-1">
          <CarbonAds />
        </div>
      </div>
      <SideFooter edit={edit} />
    </div>
  );
}

function StyleSections({ edit }: { edit: boolean }) {
  const setStyleToken = useThemeStore((s) => s.setThemeStyleToken);
  const setToken = useMemo(
    () => debounce((token: StyleTokens, color: string | null) => setStyleToken(token, color), 25),
    [setStyleToken],
  );

  return sections
    .filter(({ tokens }) => tokens.length)
    .map(({ name, tokens }) => (
      <Section key={name} name={name} items={tokens}>
        {(token) => (
          <Token
            key={token.token}
            token={token}
            onChange={(color) => setToken(token.token, color)}
            onClear={() => setToken(token.token, null)}
            edit={edit}
          />
        )}
      </Section>
    ));
}

function SyntaxSection({ edit }: { edit: boolean }) {
  const setSyntaxToken = useThemeStore((s) => s.setThemeSyntaxToken);
  const setToken = useMemo(
    () =>
      debounce((token: SyntaxTokens, content: Partial<HighlightStyleContent>) => setSyntaxToken(token, content), 25),
    [setSyntaxToken],
  );

  return (
    <Section name="Syntax" items={[...syntaxTokens]}>
      {(token) => (
        <Token
          key={token}
          syntaxToken={token}
          onChange={(color) => setToken(token, { color })}
          onClear={() => setToken(token, { color: null })}
          edit={edit}
        />
      )}
    </Section>
  );
}

function PlayersSection({ edit }: { edit: boolean }) {
  const players = useTheme()?.style.players ?? [];
  const addPlayer = useThemeStore((s) => s.addPlayer);

  const addButton = edit && (
    <Button className="mr-2" size="xs" variant="outline" onClick={addPlayer}>
      Add player
    </Button>
  );

  return (
    <Section name="Players" items={players} action={addButton}>
      {(player, index) => <Player key={index} player={player} index={index} edit={edit} />}
    </Section>
  );
}
