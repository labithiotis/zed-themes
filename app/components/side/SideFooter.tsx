import { IoBug } from 'react-icons/io5';
import { sentryOptions } from '~/utils/sentry';
import { SideDownloadButton } from './SideDownloadButton';
import { SideEditButton } from './SideEditButton';
import { SideSaveButton } from './SideSaveButton';
import { SideShareButton } from './SideShareButton';
import { SideUndoRedoButtons } from './SideUndoRedoButtons';

const linkStyles = 'text-zed-800 hover:text-zed-500 dark:text-zed-600 dark:hover:text-zed-200';

export function SideFooter({ edit }: { edit: boolean }) {
  return (
    <div className="flex flex-col items-stretch divide-y divide-neutral-300 border-t border-t-neutral-300 shadow-2xl shadow-black/60 select-none dark:divide-neutral-700 dark:border-t-neutral-700 dark:shadow-white/75">
      {edit && <SideUndoRedoButtons />}
      <div className="flex items-center gap-2 p-2">{edit ? <SideSaveButton /> : <SideEditButton />}</div>
      <div className="flex items-center gap-2 p-2">
        <SideShareButton edit={edit} />
        <SideDownloadButton />
      </div>
      <SideLinks />
    </div>
  );
}

function SideLinks() {
  return (
    <div className="flex justify-center gap-2.5 bg-neutral-200 p-3 dark:bg-neutral-900">
      <a className={linkStyles} href="https://zed.dev" target="_blank" rel="noopener noreferrer">
        zed.dev
      </a>
      <a
        className={linkStyles}
        href="https://github.com/labithiotis/zed-themes/discussions"
        target="_blank"
        rel="noopener noreferrer"
      >
        Suggestion?
      </a>
      <a
        className={linkStyles}
        href="https://www.buymeacoffee.com/labithiotis"
        target="_blank"
        rel="noopener noreferrer"
      >
        Support ♥
      </a>
      <button
        type="button"
        className={`flex cursor-pointer items-center justify-center ${linkStyles}`}
        onClick={openFeedback}
      >
        Report <IoBug className="ml-1" />
      </button>
    </div>
  );
}

async function openFeedback() {
  if (!sentryOptions.enabled) {
    window.open('https://github.com/labithiotis/zed-themes/issues', '_blank');
    return;
  }

  const { openFeedbackForm } = await import('~/utils/feedback');
  await openFeedbackForm();
}
