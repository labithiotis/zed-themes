import { createFileRoute } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { useDeferredValue, useMemo } from 'react';
import { getHomeThemes } from '~/api/themes.functions';
import { CarbonAds } from '~/components/CarbonAds';
import { ThemeCard } from '~/components/home/ThemeCard';
import { filterThemes, parseHomeSearch } from '~/components/home/themeList';
import { Layout } from '~/components/Layout';

const EAGER_CARDS = 9;
const SERVER_CARDS = 24;

export const Route = createFileRoute('/')({
  validateSearch: parseHomeSearch,
  loader: () => getHomeThemes(),
  // Browsers revalidate, so a page never points at the assets of an old deployment. The edge serves its own copy and
  // refreshes it in the background.
  headers: ({ loaderData }) =>
    loaderData && {
      'cache-control': 'public, max-age=0, must-revalidate',
      'cloudflare-cdn-cache-control': 'public, max-age=300, stale-while-revalidate=86400',
    },
  staleTime: 5 * 60_000,
  component: Home,
});

function Home() {
  const { themes } = Route.useLoaderData();
  const search = useDeferredValue(Route.useSearch());
  const visible = useMemo(() => filterThemes(themes, search), [themes, search]);
  // The server and hydration render only the first cards. React then adds the rest without blocking input.
  const renderAll = useDeferredValue(true, false);

  return (
    <Layout isHome>
      <div className="fixed right-2 bottom-2 z-100 hidden max-w-64 min-[1920px]:block min-[2048px]:max-w-96">
        <CarbonAds />
      </div>
      {visible.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center" data-testid="no-results-message">
          <Search className="size-16 text-gray-400" />
          <h3 className="mb-1 text-lg font-semibold">No results found</h3>
          <p className="text-muted-foreground max-w-sm text-center text-sm">
            We couldn't find any themes for your search.
          </p>
        </div>
      ) : (
        <div className="grid w-full grid-cols-1 gap-8 pb-6 sm:grid-cols-2 md:grid-cols-3">
          {visible.map((theme, index) =>
            renderAll || index < SERVER_CARDS ? (
              <ThemeCard key={theme.id} theme={theme} eager={index < EAGER_CARDS} />
            ) : (
              // Keeps the page at full height, so the scroll position survives a reload.
              <div key={theme.id} className="theme-card" />
            ),
          )}
        </div>
      )}
    </Layout>
  );
}
