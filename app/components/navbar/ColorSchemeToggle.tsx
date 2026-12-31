import { Moon, Sun } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { useColorScheme } from '~/providers/colorScheme';

export function ColorSchemeToggle() {
  const colorScheme = useColorScheme((s) => s.colorScheme);
  const setColorScheme = useColorScheme((s) => s.setColorScheme);

  return (
    <Button
      variant="ghost"
      size="icon"
      className="text-muted-foreground size-7"
      onClick={() => setColorScheme(colorScheme === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle theme"
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}
