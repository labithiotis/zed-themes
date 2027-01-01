import { z } from 'zod';

const zExtension = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string(),
  authors: z.array(z.string()),
  repository: z.string(),
  published_at: z.string(),
  download_count: z.number(),
});

export type Extension = z.infer<typeof zExtension>;

export async function listThemeExtensions(): Promise<Extension[]> {
  // The API returns at most 1000 extensions, so themes go missing without the `provides` filter.
  const response = await fetch('https://api.zed.dev/extensions?max_schema_version=1&provides=themes');
  if (!response.ok) throw new Error(`Zed extensions API returned ${response.status}`);
  return z.object({ data: z.array(zExtension) }).parse(await response.json()).data;
}
