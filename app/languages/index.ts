import type { ReactNode } from 'react';
import type FileIcon from '~/assets/icons/file_icons/file.svg?react';
import type { Language } from '~/providers/language';
import { csharpPack } from './csharp';
import { rustPack } from './rust';
import { tsxPack } from './tsx';

export type LanguagePack = {
  activeRow: number;
  tabs: [string, string, string];
  breadcrumbs: ReactNode[];
  files: FileItem[];
  lines: ReactNode[];
};

type FileItem = {
  Icon: typeof FileIcon;
  name: string;
  indent: number;
  selected?: boolean;
};

export const languagePacks: Record<Language, LanguagePack> = {
  rust: rustPack,
  csharp: csharpPack,
  tsx: tsxPack,
};
