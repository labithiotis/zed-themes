import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { getThemePage } from '~/api/themes.functions';
import { Layout } from '~/components/Layout';
import { Preview } from '~/components/preview/Preview';
import { Side } from '~/components/side/Side';
import { openDraft, openTheme, resumeDraft, useTheme } from '~/providers/theme';
import { createThemeFamily } from '~/providers/themeFamily';
import { TokenHighlightProvider } from '~/providers/tokenHighlight';

export const Route = createFileRoute('/themes/$themeId')({
  validateSearch: ({ name }: Record<string, unknown>): { name?: string } => ({
    name: typeof name === 'string' ? name : undefined,
  }),
  loader: ({ params }) => getThemePage({ data: params.themeId }),
  // The editor must never open an old copy: publishing it would undo newer changes.
  gcTime: 0,
  component: ThemePage,
});

function useLoadTheme() {
  const { themeId } = Route.useParams();
  const { name } = Route.useSearch();
  const data = Route.useLoaderData();
  const navigate = useNavigate();

  useEffect(() => {
    if (themeId === 'new') {
      openDraft(createThemeFamily());
      navigate({ to: '/themes/$themeId', params: { themeId: 'edit' }, replace: true });
    } else if (themeId === 'edit') {
      resumeDraft();
    } else if (data.theme) {
      openTheme(data.themeId, data.theme, name);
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
