import { useNavigate } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { FileDrop } from 'react-file-drop';
import { RxUpload } from 'react-icons/rx';
import { openDraft } from '~/providers/theme';
import type { ThemeFamilyContent } from '~/themeFamily';

async function readThemeFamily(files: FileList | null): Promise<ThemeFamilyContent> {
  const file = files?.[0];
  if (!file || files.length > 1) throw new Error('Please upload only 1 file');

  // JSONC files have an empty content type, so the extension decides for those.
  if (!/\.jsonc?$/i.test(file.name) && file.type !== 'application/json') throw new Error('Please upload a JSON file');

  const [{ default: json5 }, { themeValidator }] = await Promise.all([
    import('json5'),
    import('~/utils/themeValidator'),
  ]);
  const data = json5.parse(await file.text());
  const family = 'author' in data ? data : { name: 'zed', author: 'zed', themes: [data] };
  if (themeValidator(family)) {
    if (!family.themes.length) throw new Error('The file has no themes');
    return family;
  }

  const errors = themeValidator.errors?.map(({ message }) => message).join('\n');
  throw new Error(`File does not match Zed's theme schema!\n\nWe got the following errors:\n${errors}`);
}

export function UploadTheme() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const onFiles = async (files: FileList | null) => {
    setDragging(false);
    try {
      openDraft(await readThemeFamily(files));
      await navigate({ to: '/themes/$themeId', params: { themeId: 'edit' } });
    } catch (error) {
      alert(error instanceof SyntaxError ? 'Error parsing JSON file' : (error as Error).message);
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <>
      <FileDrop onDrop={onFiles} onFrameDragEnter={() => setDragging(true)} onFrameDragLeave={() => setDragging(false)}>
        {dragging && (
          <div className="absolute inset-0 isolate z-10 flex items-center justify-center bg-zinc-600/80 select-none">
            <h4 className="text-2xl font-bold text-white drop-shadow-lg">Drop your schema here</h4>
          </div>
        )}
      </FileDrop>
      <input
        ref={inputRef}
        type="file"
        accept=".json,.jsonc"
        className="hidden"
        aria-label="Theme file"
        onChange={(event) => onFiles(event.currentTarget.files)}
      />
      <button type="button" className="flex items-center gap-2" onClick={() => inputRef.current?.click()}>
        <RxUpload />
        <span>Upload theme</span>
      </button>
    </>
  );
}
