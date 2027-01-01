import type { ReactNode } from 'react';

export function Section<T>({
  name,
  items,
  action,
  children,
}: {
  name: string;
  items: T[];
  action?: ReactNode;
  children: (item: T, i: number) => ReactNode;
}) {
  return (
    <details className="group open:bg-neutral-200 dark:open:bg-neutral-900">
      <summary className="flex cursor-pointer list-none items-center justify-between p-2 font-medium hover:bg-zinc-200 dark:hover:bg-neutral-700">
        <div className="flex flex-1 items-center gap-2 select-none">
          <span className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-md bg-zinc-200 text-xs text-blue-800 shadow-md dark:bg-zinc-700 dark:text-neutral-300">
            {items.length}
          </span>
          <span className="text-zed-800 flex-1 text-sm dark:text-zinc-300">{name}</span>
          {action}
        </div>
        <span className="transition group-open:rotate-180 dark:text-zinc-300">
          <svg
            fill="none"
            width="24"
            height="24"
            shapeRendering="geometricPrecision"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <title>&gt;</title>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </summary>
      <div className="relative pb-2">
        <div className="absolute -top-0.5 left-0 block h-px w-full shadow-black/60 drop-shadow-2xl dark:shadow-white/60" />
        {items.map(children)}
      </div>
    </details>
  );
}
