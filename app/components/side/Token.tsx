import { useCallback, useState } from 'react';
import { HexAlphaColorPicker } from 'react-colorful';
import { currentTheme, useThemeStore } from '~/providers/theme';
import { useTokenHighlight } from '~/providers/tokenHighlight';
import { cn } from '~/utils';
import type { StyleTokens, SyntaxTokens } from '../../providers/tokens';
import type { FontStyleContent, HighlightStyleContent } from '../../themeFamily';
import type { TokenInfo } from './sections';
import { TokenInput } from './TokenInput';

function useColor(token?: StyleTokens, syntaxToken?: SyntaxTokens) {
  return useThemeStore((s) => {
    const style = currentTheme(s)?.style;
    if (syntaxToken) return style?.syntax?.[syntaxToken]?.color;
    return token && style?.[token];
  });
}

export function Token({
  token,
  syntaxToken,
  onChange,
  onClear,
  edit,
}: {
  token?: TokenInfo;
  syntaxToken?: SyntaxTokens;
  onChange(color: string): void;
  onClear(): void;
  edit?: boolean;
}) {
  const name = token?.name ?? syntaxToken ?? '';
  const description = token?.description ?? null;
  const [showColor, setShowColor] = useState(false);
  const color = useColor(token?.token, syntaxToken);
  const { setHighlightedToken, clearHighlightedToken } = useTokenHighlight();

  const handleMouseEnter = useCallback(() => {
    if (syntaxToken) {
      setHighlightedToken({ type: 'syntax', token: syntaxToken });
    } else if (token?.token) {
      setHighlightedToken({ type: 'style', token: token.token });
    }
  }, [syntaxToken, token?.token, setHighlightedToken]);

  const handleMouseLeave = useCallback(() => {
    clearHighlightedToken();
  }, [clearHighlightedToken]);

  return (
    <fieldset
      className="flex min-w-0 flex-col px-4 py-1"
      aria-label={name}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex flex-row items-center gap-2" title={!showColor && description ? description : undefined}>
        <button
          type="button"
          className={cn(
            'color-preview h-9 min-h-9 w-9 min-w-9 rounded border outline-hidden active:translate-y-0 active:scale-100',
            {
              'cursor-pointer hover:-translate-y-px hover:scale-105 hover:pb-px': edit,
            },
          )}
          style={{
            color: color ? color : 'transparent',
            borderColor: color ? `color-mix(in xyz, ${color} 70%, black)` : '#808080',
          }}
          onClick={() => setShowColor(!showColor)}
          aria-label="Token color preview toggle color picker"
          disabled={!edit}
        />
        <div className="flex flex-1 flex-col text-sm text-zinc-800 dark:text-zinc-300">
          <button
            type="button"
            onClick={() => setShowColor(!showColor)}
            className={cn('pl-1 text-left outline-hidden', {
              'cursor-pointer hover:text-zinc-600 dark:hover:text-zinc-200': edit,
            })}
            aria-label="Token color name toggle color picker"
            disabled={!edit}
          >
            {name}
          </button>
          <div className="flex items-center gap-2">
            <TokenInput
              value={color ?? ''}
              className={cn(
                'h-5.5 flex-1 rounded border border border-solid border-transparent bg-transparent px-1 text-zinc-600 outline-hidden focus:border-zinc-400 focus:text-black dark:text-zinc-500 dark:focus:border-zinc-500 dark:focus:text-white',
                {
                  'cursor-pointer hover:border-zinc-300 hover:bg-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800':
                    edit,
                },
              )}
              type="text"
              placeholder="unset"
              disabled={!edit}
              onChange={(e) => onChange(e.currentTarget.value?.trim())}
              onClear={onClear}
            />
            {syntaxToken && <FontControls token={syntaxToken} edit={edit} />}
          </div>
        </div>
      </div>
      {showColor && (
        <div className="flex flex-1 flex-col py-2">
          {!!description && <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>}
          <HexAlphaColorPicker color={color ?? ''} onChange={onChange} />
        </div>
      )}
    </fieldset>
  );
}

const selectStyles =
  'h-5.5 w-16 rounded-md border border-neutral-300 bg-transparent text-neutral-900 text-sm outline-hidden focus:border-blue-500 focus:ring-blue-500 dark:border-neutral-600 dark:text-white dark:focus:border-blue-500 dark:focus:ring-blue-500';

const fontStyles = ['normal', 'italic', 'oblique'] satisfies FontStyleContent[];
const fontWeights = [100, 200, 300, 400, 500, 600, 700, 800, 900] satisfies HighlightStyleContent['font_weight'][];

function FontControls({ token, edit }: { token: SyntaxTokens; edit?: boolean }) {
  const syntax = useThemeStore((s) => currentTheme(s)?.style?.syntax?.[token]);
  const setSyntaxToken = useThemeStore((s) => s.setThemeSyntaxToken);

  return (
    <>
      <select
        aria-label={`${token} font style`}
        disabled={!edit}
        className={selectStyles}
        value={syntax?.font_style ?? 'unset'}
        onChange={({ target }) =>
          setSyntaxToken(token, { font_style: fontStyles.find((style) => style === target.value) ?? null })
        }
      >
        <option>unset</option>
        {fontStyles.map((style) => (
          <option key={style}>{style}</option>
        ))}
      </select>
      <select
        aria-label={`${token} font weight`}
        disabled={!edit}
        className={selectStyles}
        value={syntax?.font_weight?.toString() ?? 'unset'}
        onChange={({ target }) =>
          setSyntaxToken(token, { font_weight: fontWeights.find((weight) => weight === Number(target.value)) ?? null })
        }
      >
        <option>unset</option>
        {fontWeights.map((weight) => (
          <option key={weight}>{weight}</option>
        ))}
      </select>
    </>
  );
}
