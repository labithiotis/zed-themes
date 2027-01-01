import { FullPageMessage } from './FullPageMessage';

export function NotFoundPage() {
  return (
    <FullPageMessage heading="404" title="Something's missing">
      We couldn't find that page.
    </FullPageMessage>
  );
}
