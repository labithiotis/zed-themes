import { toast } from '~/components/ui/use-toast';

export async function copyWithToast(text: string, description: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast({ variant: 'success', description });
  } catch {
    toast({ variant: 'destructive', description: 'Permission is disallowed to copy to clipboard.' });
  }
}
