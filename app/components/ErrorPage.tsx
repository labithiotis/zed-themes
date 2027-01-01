import type { ErrorComponentProps } from '@tanstack/react-router';
import { useEffect } from 'react';
import { reportError } from '~/utils/reportError';
import { FullPageMessage } from './FullPageMessage';

export function ErrorPage({ error }: ErrorComponentProps) {
  useEffect(() => {
    reportError(error);
  }, [error]);

  return (
    <FullPageMessage heading="Oops!" title="Something unexpected happened">
      {error instanceof Error ? error.message : 'Unknown error'}
    </FullPageMessage>
  );
}
