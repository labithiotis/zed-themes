import { useUser } from '@clerk/tanstack-react-start';
import { useRouter } from '@tanstack/react-router';
import { lazy, Suspense, useState } from 'react';
import { IoMdClose } from 'react-icons/io';
import { resetBackgrounds } from '~/api/uploads.functions';
import type { AppearanceContent } from '~/themeFamily';
import { Button } from '../ui/button';
import { Tooltip, TooltipContent, TooltipPortal, TooltipTrigger } from '../ui/tooltip';
import { toast } from '../ui/use-toast';

const UploadBackgroundButton = lazy(() => import('./UploadBackgroundButton'));

type Props = {
  appearance: AppearanceContent;
  isCustom: boolean;
  onChange: (url: string | undefined) => void;
};

export function BackgroundControl({ appearance, isCustom, onChange }: Props) {
  const { isSignedIn } = useUser();
  if (!isSignedIn) return null;

  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <div className="absolute top-2 left-2">
          {isCustom ? (
            <ResetButton onReset={() => onChange(undefined)} />
          ) : (
            <Suspense>
              <UploadBackgroundButton
                imageKey={appearance === 'dark' ? 'bgPreviewImageDark' : 'bgPreviewImageLight'}
                onUploaded={onChange}
              />
            </Suspense>
          )}
        </div>
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent side="top">
          {isCustom ? 'Reset custom background image' : `Set custom background image for ${appearance} mode`}
        </TooltipContent>
      </TooltipPortal>
    </Tooltip>
  );
}

function ResetButton({ onReset }: { onReset: () => void }) {
  const router = useRouter();
  const [resetting, setResetting] = useState(false);

  const reset = async () => {
    setResetting(true);
    try {
      await resetBackgrounds();
      await router.invalidate();
      onReset();
    } catch {
      toast({ variant: 'destructive', description: 'Unable to reset background image.' });
    }
    setResetting(false);
  };

  return (
    <Button
      size="xs"
      variant="ghost"
      className="size-min bg-white/10 p-1"
      aria-label="Reset custom background image"
      onClick={reset}
      loading={resetting}
    >
      <IoMdClose />
    </Button>
  );
}
