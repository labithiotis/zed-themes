import { useState } from 'react';
import { RxShare1 } from 'react-icons/rx';
import { shareTheme } from '~/api/themes.functions';
import { useThemeStore } from '~/providers/theme';
import { copyWithToast } from '~/utils/copyWithToast';
import { Button } from '../ui/button';
import { toast } from '../ui/use-toast';

export function SideShareButton({ edit }: { edit: boolean }) {
  const [sharing, setSharing] = useState(false);
  const themeFamily = useThemeStore((s) => s.themeFamily);

  const shareDraft = async () => {
    setSharing(true);
    try {
      const result = await shareTheme({ data: JSON.stringify(themeFamily) });
      if (result.status === 'invalid') {
        toast({ variant: 'destructive', description: 'Theme is not valid, so it cannot be shared yet.' });
      } else {
        await copyWithToast(location.origin + result.path, 'A shareable url has been copied to your clipboard.');
      }
    } catch {
      toast({ variant: 'destructive', description: 'Unable to share theme.' });
    }
    setSharing(false);
  };

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={edit ? shareDraft : () => copyWithToast(location.href, 'Link has been copied to your clipboard.')}
      className="flex flex-1 items-center gap-1"
      loading={sharing}
    >
      <RxShare1 />
      Share
    </Button>
  );
}
