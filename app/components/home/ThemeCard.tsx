import { memo } from 'react';
import { FaGithub, FaStar } from 'react-icons/fa';
import { RxDownload } from 'react-icons/rx';
import { Badge } from '~/components/ui/badge';
import type { ThemeSummary } from '~/types';
import { numberFormatter } from '~/utils/numberFormatter';
import { ThemeCarousel } from './ThemeCarousel';

type Props = { theme: ThemeSummary; eager: boolean };

export const ThemeCard = memo(function ThemeCard({ theme, eager }: Props) {
  return (
    <article className="theme-card" data-testid="theme" data-theme-id={theme.id} data-theme-name={theme.name}>
      <div className="flex items-center gap-2">
        <h4 className="flex-1 truncate text-lg">{theme.name}</h4>
        {theme.bundled ? (
          <Badge variant="outline" title="This theme is already included with zed, install via extensions">
            Included
          </Badge>
        ) : (
          <a
            href={`/download/themes/${encodeURIComponent(theme.id)}`}
            className="flex items-center gap-1 rounded-sm px-1 text-sm hover:bg-neutral-200 dark:hover:bg-neutral-800"
            aria-label={`Download ${theme.name} theme`}
            title="Download theme to ~/.config/zed/themes"
          >
            <RxDownload />
            Download
          </a>
        )}
      </div>
      <ThemeStats theme={theme} />
      <ThemeCarousel theme={theme} eager={eager} />
    </article>
  );
});

function ThemeStats({ theme }: { theme: ThemeSummary }) {
  return (
    <div className="flex items-center gap-2 pb-1 text-xs text-neutral-700 dark:text-neutral-300">
      <span className="flex-1 truncate">By {theme.author.replace(/<.*>?$/, '').trim()}</span>
      {theme.bundled && theme.repoUrl && (
        <a
          href={theme.repoUrl}
          rel="noreferrer"
          target="_blank"
          className="flex items-center gap-0.5 hover:text-black dark:hover:text-white"
          aria-label="Github repository link"
        >
          <FaGithub size={12} />
          {theme.repoStars !== null && (
            <>
              {numberFormatter(theme.repoStars).toLowerCase()}
              <FaStar size={10} />
            </>
          )}
        </a>
      )}
      {!!theme.installCount && (
        <span className="opacity-80">{numberFormatter(theme.installCount).toLowerCase()} installs</span>
      )}
    </div>
  );
}
