import { generateUploadButton } from '@uploadthing/react';
import imageResize from 'image-resize';
import { Image } from 'lucide-react';
import type { UploadRouter } from '~/api/uploads.server';
import type { BackgroundKey } from '~/utils/userPrefs.server';
import { toast } from '../ui/use-toast';

const UploadButton = generateUploadButton<UploadRouter>({ url: '/api/upload-image' });

type Props = { imageKey: BackgroundKey; onUploaded: (url: string) => void };

async function resize(file: File) {
  const resized = await imageResize(file, { quality: 0.8, width: 1024, outputType: 'blob' });
  return new File([resized as Blob], file.name);
}

export default function UploadBackgroundButton({ imageKey, onUploaded }: Props) {
  return (
    <UploadButton
      endpoint="imageUploader"
      input={{ imageKey }}
      onBeforeUploadBegin={(files) => {
        // A focused button keeps the tooltip open.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        return Promise.all(files.map(resize));
      }}
      onClientUploadComplete={([file]) => file && onUploaded(file.ufsUrl)}
      onUploadError={({ message }) => {
        toast({ variant: 'destructive', description: `Upload failed: ${message}` });
      }}
      appearance={{
        button: 'w-min h-min p-1 rounded-xs bg-neutral-950/55 text-neutral-400',
        allowedContent: 'hidden',
        container: ({ ready }) => (ready ? '' : 'hidden'),
      }}
      content={{ button: ({ ready }) => ready && <Image size={12} /> }}
    />
  );
}
