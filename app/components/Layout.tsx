import { useLocation } from '@tanstack/react-router';
import type { PropsWithChildren } from 'react';
import { cn } from '~/utils';
import { AnnouncementBanner } from './AnnouncementBanner';
import { Navbar } from './navbar/Navbar';

export function Layout({ children, className = 'container pt-6' }: PropsWithChildren<{ className?: string }>) {
  const isHome = useLocation({ select: (location) => location.pathname === '/' });

  return (
    <div className="flex size-full flex-col content-stretch bg-stone-300 dark:bg-stone-900 dark:text-zinc-200">
      {!isHome && <AnnouncementBanner />}
      <Navbar isHome={isHome} />
      <main className={cn('isolate', isHome ? 'mt-20 md:mt-14' : 'mt-30 md:mt-24', className)}>{children}</main>
    </div>
  );
}
