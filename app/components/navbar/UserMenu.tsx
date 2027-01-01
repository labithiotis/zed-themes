import { SignInButton, UserButton, useAuth } from '@clerk/tanstack-react-start';
import { dark } from '@clerk/themes';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { RxPerson } from 'react-icons/rx';
import { Button } from '~/components/ui/button';
import { useColorScheme } from '~/providers/colorScheme';

export function UserMenu() {
  const { isLoaded, isSignedIn } = useAuth();
  const pathname = useLocation({ select: (location) => location.pathname });

  if (isSignedIn) return <SignedInMenu />;

  const button = (
    <Button size="xs" variant="ghost" disabled={!isLoaded}>
      Sign in
    </Button>
  );
  if (!isLoaded) return button;

  return (
    <SignInButton mode="modal" forceRedirectUrl={pathname} signUpForceRedirectUrl={pathname}>
      {button}
    </SignInButton>
  );
}

function SignedInMenu() {
  const navigate = useNavigate();
  const colorScheme = useColorScheme((s) => s.colorScheme);

  return (
    <div className="size-7 rounded-full bg-gray-300">
      <UserButton appearance={{ theme: colorScheme === 'dark' ? dark : undefined }}>
        <UserButton.MenuItems>
          <UserButton.Action
            label="My themes"
            labelIcon={<RxPerson />}
            onClick={() => navigate({ to: '/users/themes' })}
          />
        </UserButton.MenuItems>
      </UserButton>
    </div>
  );
}
