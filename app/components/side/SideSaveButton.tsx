import { useUser } from '@clerk/tanstack-react-start';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { RxUpload } from 'react-icons/rx';
import { saveTheme } from '~/api/themes.functions';
import { useThemeStore } from '~/providers/theme';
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
  const { themeId } = useParams({ from: '/themes/$themeId' });
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const themeFamily = useThemeStore((s) => s.themeFamily);
  const isDraft = themeId === 'edit';

  const publish = async () => {
    setSaving(true);
    try {
      const theme = JSON.stringify({ ...themeFamily, author: getAuthor(user) });
      const result = await saveTheme({ data: { id: isDraft ? undefined : themeId, theme } });

      if (result.status === 'saved') {
        toast({ variant: 'success', description: '🎉 Theme has been published.' });
        if (isDraft) await navigate({ to: '/themes/$themeId', params: { themeId: result.id } });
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
    setSaving(false);
  };

  if (user) {
    return (
      <Button size="sm" className="flex flex-1 items-center gap-1" onClick={publish} loading={saving}>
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
