import { createFileRoute, useNavigate } from '@tanstack/react-router';
import json5 from 'json5';
import { useEffect } from 'react';
import { getThemePage } from '~/api/themes.functions';
import { Layout } from '~/components/Layout';
import { Preview } from '~/components/preview/Preview';
import { Side } from '~/components/side/Side';
import { LOCAL_STORAGE_THEME_SYNC_KEY, useTheme, useThemeStore } from '~/providers/theme';
import { createThemeFamily } from '~/providers/themeFamily';
import { TokenHighlightProvider } from '~/providers/tokenHighlight';
import { themeValidator } from '~/utils/themeValidator';

export const Route = createFileRoute('/themes/$themeId')({
  validateSearch: ({ name }: Record<string, unknown>): { name?: string } => ({
    name: typeof name === 'string' ? name : undefined,
  }),
  loader: ({ params }) => getThemePage({ data: params.themeId }),
  component: ThemePage,
});

function readLocalTheme() {
  try {
    const theme: unknown = json5.parse(localStorage.getItem(LOCAL_STORAGE_THEME_SYNC_KEY) ?? '{}');
    if (themeValidator(theme)) return theme;
  } catch {
    // An unreadable draft is treated the same as no draft.
  }
  return createThemeFamily();
}

function useLoadTheme() {
  const { themeId } = Route.useParams();
  const { name } = Route.useSearch();
  const data = Route.useLoaderData();
  const navigate = useNavigate();

  useEffect(() => {
    const { themeId: loadedId, themeFamily, setThemeFamily } = useThemeStore.getState();

    if (themeId === 'new') {
      setThemeFamily(null, createThemeFamily());
      navigate({ to: '/themes/$themeId', params: { themeId: 'edit' }, replace: true });
    } else if (themeId === 'edit') {
      if (!themeFamily) setThemeFamily(null, readLocalTheme());
    } else if (data.theme && (!loadedId || loadedId !== data.themeId)) {
      setThemeFamily(data.themeId, data.theme, name);
    }
  }, [themeId, name, data, navigate]);
}

function ThemePage() {
  const { themeId } = Route.useParams();
  const { editable, userPrefs } = Route.useLoaderData();
  const theme = useTheme();
  useLoadTheme();

  return (
    <Layout className="flex h-full overflow-hidden">
      <TokenHighlightProvider>
        <div className="flex flex-1 overflow-hidden" key={themeId}>
          <Side edit={editable} />
          {theme && <Preview userPrefs={userPrefs} />}
        </div>
      </TokenHighlightProvider>
    </Layout>
  );
}
