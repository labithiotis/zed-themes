import { Link, useParams } from '@tanstack/react-router';
import { ButtonMenu } from '~/components/ui/button-menu';
import { DropdownMenuItem } from '~/components/ui/dropdown-menu';
import { cn } from '~/utils';
import { ColorSchemeToggle } from './ColorSchemeToggle';
import { HomeControls } from './HomeControls';
import { InstallGuide } from './InstallGuide';
import { LanguageSelect } from './LanguageSelect';
import { UploadTheme } from './UploadTheme';
import { UserMenu } from './UserMenu';

export function Navbar({ isHome }: { isHome: boolean }) {
  const { themeId } = useParams({ strict: false });

  return (
    <header
      className={cn(
        'border-border/40 bg-background/95 supports-backdrop-filter:bg-background/60 fixed z-25 w-screen backdrop-blur-sm',
        isHome ? 'top-0' : 'top-10',
      )}
    >
      <nav
        className={cn(
          'flex justify-between gap-1 py-1.5',
          isHome
            ? 'container h-20 flex-col-reverse items-end px-2 md:h-14 md:flex-row md:items-center md:px-8'
            : 'h-14 flex-row items-center px-3',
        )}
      >
        <div className="flex w-full items-center gap-3">
          <Link to="/" rel="home" className="text-zed-800 dark:text-zed-400 text-xl font-semibold whitespace-nowrap">
            Zed Themes
          </Link>
          {isHome && <HomeControls />}
        </div>
        <div className="flex items-center gap-2">
          <InstallGuide />
          <ColorSchemeToggle />
          {themeId ? <LanguageSelect /> : <CreateMenu />}
          <UserMenu />
        </div>
      </nav>
    </header>
  );
}

function CreateMenu() {
  return (
    <ButtonMenu
      size="xs"
      variant="outline"
      label={
        <Link to="/themes/$themeId" params={{ themeId: 'new' }}>
          Create
        </Link>
      }
    >
      <DropdownMenuItem onSelect={(event) => event.preventDefault()}>
        <UploadTheme />
      </DropdownMenuItem>
    </ButtonMenu>
  );
}
