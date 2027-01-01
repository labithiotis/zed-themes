import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { Button } from './ui/button';

type Props = { heading: string; title: string; children: ReactNode };

export function FullPageMessage({ heading, title, children }: Props) {
  return (
    <section className="flex h-screen w-screen items-center justify-center px-4 text-center">
      <div className="mx-auto max-w-(--breakpoint-sm)">
        <h1 className="mb-4 text-7xl font-extrabold tracking-tight lg:text-9xl">{heading}</h1>
        <p className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">{title}</p>
        <div className="text-muted-foreground mb-4 text-lg font-light">{children}</div>
        <Button asChild>
          <Link to="/">Return to home</Link>
        </Button>
      </div>
    </section>
  );
}
