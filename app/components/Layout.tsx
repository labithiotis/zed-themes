import type { PropsWithChildren } from 'react';
import { cn } from '~/utils';
import { AnnouncementBanner } from './AnnouncementBanner';
import { Navbar } from './navbar/Navbar';

type LayoutProps = PropsWithChildren<{
  className?: string;
  /** Set by the home page itself. The URL already changes while the previous page is still showing. */
  isHome?: boolean;
}>;

export function Layout({ children, className = 'container pt-6', isHome = false }: LayoutProps) {
  return (
    <div className="flex size-full flex-col content-stretch bg-stone-300 dark:bg-stone-900 dark:text-zinc-200">
      {!isHome && <AnnouncementBanner />}
      <Navbar isHome={isHome} />
      <main className={cn('isolate', isHome ? 'mt-20 md:mt-14' : 'mt-30 md:mt-24', className)}>{children}</main>
    </div>
  );
}
