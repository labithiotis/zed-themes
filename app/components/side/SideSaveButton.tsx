import { useUser } from '@clerk/tanstack-react-start';
import { useNavigate } from '@tanstack/react-router';
import { RxUpload } from 'react-icons/rx';
import { saveTheme } from '~/api/themes.functions';
import { startSaving, useThemeStore } from '~/providers/theme';
import { getAuthor } from '~/utils/getAuthor';
import type { ThemeError } from '~/utils/themeValidator';
import { Button } from '../ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { toast } from '../ui/use-toast';

const failures = {
  unauthorized: 'You must be logged in to save a theme.',
  nameConflict: 'A theme with that name already exists.',
  forbidden: 'You do not have permission to edit this theme.',
  notFound: 'Theme not found.',
  invalid: 'Invalid theme',
};

export function SideSaveButton() {
  const { user } = useUser();
  const navigate = useNavigate();
  // Kept in the store, so that leaving and coming back does not allow a second publish next to the first.
  const saving = useThemeStore((s) => s.isSaving);

  const publish = async () => {
    // The id has to come from the store too, so that a theme is only ever saved over itself.
    const { themeId, themeFamily } = useThemeStore.getState();
    const finishSaving = startSaving();
    let savedId: string | undefined;
    try {
      const theme = JSON.stringify({ ...themeFamily, author: getAuthor(user) });
      const result = await saveTheme({ data: { id: themeId ?? undefined, theme } });

      if (result.status === 'saved') {
        savedId = result.id;
        toast({ variant: 'success', description: '🎉 Theme has been published.' });
      } else {
        const errors = result.status === 'invalid' ? result.errors : [];
        toast({
          variant: 'destructive',
          description: <SaveErrors message={failures[result.status]} errors={errors} />,
        });
      }
    } catch {
      toast({ variant: 'destructive', description: 'Unable to publish theme.' });
    }

    const isStillOpen = finishSaving(savedId);
    if (savedId && isStillOpen && location.pathname === '/themes/edit') {
      // Replaces the draft's page, because publishing from there again would create a copy.
      await navigate({ to: '/themes/$themeId', params: { themeId: savedId }, replace: true });
    }
  };

  if (user) {
    return (
      <Button size="sm" className="flex flex-1 items-center gap-1" onClick={publish} loading={saving} disabled={saving}>
        <RxUpload />
        <span>Publish</span>
      </Button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button size="sm" variant="secondary" disabled className="flex flex-1 items-center gap-1">
          <RxUpload />
          <span>Publish</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>Sign in to publish</TooltipContent>
    </Tooltip>
  );
}

function SaveErrors({ message, errors }: { message: string; errors: ThemeError[] }) {
  return (
    <div className="flex flex-col gap-1">
      <strong>{message}</strong>
      {errors.map(({ path, message }) => (
        <div key={path + message}>
          <strong>{path}</strong> <i>{message}</i>
        </div>
      ))}
    </div>
  );
}
