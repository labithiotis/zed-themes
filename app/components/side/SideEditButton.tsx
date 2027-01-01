import { useNavigate } from '@tanstack/react-router';
import { RxPencil1 } from 'react-icons/rx';
import { openDraft, useThemeStore } from '~/providers/theme';
import { Button } from '../ui/button';

export function SideEditButton() {
  const navigate = useNavigate();

  const startDraft = async () => {
    const { themeFamily, themeIndex } = useThemeStore.getState();
    if (!themeFamily) return;
    openDraft(themeFamily, themeIndex ?? 0);
    await navigate({ to: '/themes/$themeId', params: { themeId: 'edit' } });
  };

  return (
    <Button size="sm" variant="outline" className="flex flex-1 items-center gap-1" onClick={startDraft}>
      <RxPencil1 />
      <span>Edit this theme</span>
    </Button>
  );
}
