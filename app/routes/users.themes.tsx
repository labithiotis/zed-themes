import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useId, useState } from 'react';
import { AiOutlineFileAdd } from 'react-icons/ai';
import { getUserThemes, removeTheme } from '~/api/themes.functions';
import { Layout } from '~/components/Layout';
import { Button } from '~/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import { toast } from '~/components/ui/use-toast';
import type { ThemeSummary } from '~/types';

export const Route = createFileRoute('/users/themes')({
  loader: () => getUserThemes(),
  component: UserThemes,
});

function UserThemes() {
  const themes = Route.useLoaderData();
  return <Layout>{themes.length ? <ThemesTable themes={themes} /> : <NoThemes />}</Layout>;
}

function NoThemes() {
  return (
    <div className="mt-20 flex flex-col items-center">
      <AiOutlineFileAdd size={40} />
      <h2 className="text-lg font-semibold">You have no themes yet</h2>
      <p className="mb-4">Get started by creating a new theme.</p>
      <Button size="sm" asChild>
        <Link to="/themes/$themeId" params={{ themeId: 'new' }}>
          Create theme
        </Link>
      </Button>
    </div>
  );
}

function ThemesTable({ themes }: { themes: ThemeSummary[] }) {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead>Theme family name</TableHead>
          <TableHead>Themes</TableHead>
          <TableHead>Date updated</TableHead>
          <TableHead />
        </tr>
      </TableHeader>
      <TableBody>
        {themes.map((theme) => (
          <TableRow key={theme.id}>
            <TableCell className="truncate font-medium">{theme.name}</TableCell>
            <TableCell>{theme.variants.length}</TableCell>
            <TableCell>{theme.updatedDate.toISOString().split('.').at(0)}</TableCell>
            <TableCell className="flex flex-1 justify-end gap-2">
              <DeleteAction theme={theme} />
              <Button size="xs" asChild>
                <Link to="/themes/$themeId" params={{ themeId: theme.id }}>
                  Edit theme
                </Link>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function DeleteAction({ theme }: { theme: ThemeSummary }) {
  const router = useRouter();
  const inputId = useId();
  const [name, setName] = useState('');
  const [deleting, setDeleting] = useState(false);

  const deleteTheme = async () => {
    setDeleting(true);
    try {
      const { status } = await removeTheme({ data: theme.id });
      if (status === 'forbidden') throw new Error(status);
      await router.invalidate();
    } catch {
      toast({ variant: 'destructive', description: 'Unable to delete theme.' });
    }
    setDeleting(false);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="xs" variant="destructive">
          Delete
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you sure?</DialogTitle>
          <DialogDescription>The theme will be deleted and cannot be recovered.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId}>
            Please enter "<strong>{theme.name}</strong>" to confirm.
          </label>
          <Input
            id={inputId}
            placeholder="Enter theme name to delete"
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <DialogFooter className="flex justify-between gap-2 sm:justify-between">
          <Button variant="destructive" disabled={theme.name !== name} loading={deleting} onClick={deleteTheme}>
            Delete
          </Button>
          <DialogClose asChild>
            <Button variant="secondary">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
