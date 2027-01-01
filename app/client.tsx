import { StartClient } from '@tanstack/react-start/client';
import { StrictMode, startTransition } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { reportError, startErrorReporting } from './utils/reportError';

startErrorReporting();

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
    // Errors caught by a boundary are reported by ErrorPage.
    { onUncaughtError: reportError, onRecoverableError: reportError },
  );
});
