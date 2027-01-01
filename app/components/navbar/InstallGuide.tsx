import { Button } from '~/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { copyWithToast } from '~/utils/copyWithToast';
import { getZedMachine, zedThemeInstallPaths } from '~/utils/zedInstallPath';

export function InstallGuide() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="xs" variant="ghost" className="hidden items-center gap-1 md:flex">
          How to install themes?
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Installing themes</DialogTitle>
        </DialogHeader>
        <InstallSteps />
      </DialogContent>
    </Dialog>
  );
}

function InstallSteps() {
  const path = zedThemeInstallPaths[getZedMachine()];

  return (
    <div className="flex flex-col gap-1.5">
      <p>
        Themes that are marked as "included" are ones that are already added to Zed's extensions repo, you can install
        those by searching for theme name in the extensions panel within Zed.
      </p>
      <p>
        Community themes, which are ones hosted here can be downloaded and installed by placing the theme in the
        following directory on your system:
      </p>
      <Button
        onClick={() => copyWithToast(path, `${path} is copied to your clipboard`)}
        variant="ghost"
        size="sm"
        className="-ml-1"
      >
        <code>{path}</code>
      </Button>
    </div>
  );
}
