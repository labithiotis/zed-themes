import json5 from 'json5';
import type { ThemeFamilyContent } from '~/themeFamily';

export type RepoTheme = { stars: number; family: ThemeFamilyContent };

type Repo = { owner: string; name: string };
type Listing = { stargazerCount: number; object: { entries?: { name: string; type: string }[] } | null };
type File = { object: { text?: string | null; isTruncated?: boolean } | null };

function parseRepo(url: string): Repo | undefined {
  const [, owner, name] = /github\.com\/([^/]+)\/([^/#?]+)/.exec(url) ?? [];
  return owner && name ? { owner, name: name.replace(/\.git$/, '') } : undefined;
}

/** Runs one GraphQL query with a selection per repository. Missing repositories come back as null. */
async function queryRepos<T>(token: string, selections: { repo: Repo; fields: string }[]): Promise<(T | null)[]> {
  if (selections.length === 0) return [];
  const fields = selections.map(
    ({ repo, fields }, index) =>
      `r${index}: repository(owner: ${JSON.stringify(repo.owner)}, name: ${JSON.stringify(repo.name)}) { ${fields} }`,
  );

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'user-agent': 'theme-sync-worker' },
    body: JSON.stringify({ query: `{ ${fields.join('\n')} }` }),
  });
  if (!response.ok) throw new Error(`GitHub GraphQL returned ${response.status}`);

  const { data, errors } = await response.json<{ data?: Record<string, T | null>; errors?: { message: string }[] }>();
  if (!data) throw new Error(`GitHub GraphQL failed: ${errors?.[0]?.message}`);
  return selections.map((_, index) => data[`r${index}`] ?? null);
}

/** GraphQL cuts files off at 512 KB, larger ones have to be downloaded. */
async function fetchRawFile({ owner, name }: Repo, file: string) {
  const url = `https://raw.githubusercontent.com/${owner}/${name}/HEAD/themes/${encodeURIComponent(file)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${url}`);
  return response.text();
}

function parseThemeFamily(text: string): ThemeFamilyContent | undefined {
  try {
    const family = json5.parse(text);
    return Array.isArray(family?.themes) ? family : undefined;
  } catch {
    return undefined;
  }
}

/** Reads the first JSON file in each repository's `themes` directory. Repositories without one are left out. */
export async function fetchRepoThemes(token: string, urls: string[]): Promise<Map<string, RepoTheme>> {
  const repos = urls.flatMap((url) => {
    const repo = parseRepo(url);
    return repo ? { url, repo } : [];
  });

  const listings = await queryRepos<Listing>(
    token,
    repos.map(({ repo }) => ({
      repo,
      fields: 'stargazerCount object(expression: "HEAD:themes") { ... on Tree { entries { name type } } }',
    })),
  );

  const candidates = repos.flatMap(({ url, repo }, index) => {
    const listing = listings[index];
    const file = listing?.object?.entries?.find(({ name, type }) => type === 'blob' && name.endsWith('.json'));
    return listing && file ? { url, repo, stars: listing.stargazerCount, file: file.name } : [];
  });

  const files = await queryRepos<File>(
    token,
    candidates.map(({ repo, file }) => ({
      repo,
      fields: `object(expression: ${JSON.stringify(`HEAD:themes/${file}`)}) { ... on Blob { text isTruncated } }`,
    })),
  );

  const themes = new Map<string, RepoTheme>();
  for (const [index, { url, repo, stars, file }] of candidates.entries()) {
    const blob = files[index]?.object;
    const text = blob?.isTruncated ? await fetchRawFile(repo, file) : blob?.text;
    const family = text ? parseThemeFamily(text) : undefined;
    if (family) themes.set(url, { stars, family });
    else console.warn(JSON.stringify({ message: 'Not a Zed theme file', url }));
  }
  return themes;
}
