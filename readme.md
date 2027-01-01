## Zed Themes

Welcome to zed themes, a place to create, share and explore themes for the zed code editor.

It's still very early days for this project, but I'm excited to see where it goes. If you have any ideas or suggestions, please feel free to open an issue or pull request.

So of the tokens are still a work in progress, zed seems to have more tokens than currently used in the theme file. I will be adding more tokens as I find out what they are used for.

## Installing new themes

1. Download the `theme.json` from zed-themes.com
2. Move `theme.json` to `~/.config/zed/themes`
3. Enjoy your new Zed theme.

## Contributing

If you have any ideas or suggestions, please feel free to open an issue or pull request.

## Running the project locally

Prerequisites: Node.js 24+, pnpm and [Clerk](https://clerk.com) dev keys.

1. Clone the repo and run `pnpm install`
2. Set up the environment variables, see below
3. Run `pnpm db:seed` to create the local database with a few themes
4. Run `pnpm dev` and open `http://localhost:3000`

`pnpm check` runs Biome, React Doctor, TypeScript and the unit tests. `pnpm test:e2e` runs Playwright against a
production build.

## Environment variables

[varlock](https://varlock.dev) loads and validates them. `.env.schema` lists every variable. `ENV` is `development` or
`production`, and defaults to `development`, which reads the Clerk keys that end in `_DEV`.

Secrets come from the project's 1Password Environment. With access to it, turn on Settings > Developer > Integrate with
1Password CLI in the 1Password app. Without access, create `.env.development.local` with your own Clerk dev keys:

```
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

Then put `CI=true` in front of commands that load the variables, such as `CI=true pnpm dev`, which skips 1Password.

The sync also needs `GITHUB_TOKEN`, and preview backgrounds need `UPLOADTHING_TOKEN`. Run `pnpm exec varlock load` to
check the result with secrets masked. varlock does not work alongside a `.dev.vars` file.

## How it works

The site is a [TanStack Start](https://tanstack.com/start) app on Cloudflare Workers, configured in `wrangler.jsonc`.

- **Data**: D1 stores themes, KV stores shared drafts and user preferences.
- **Caching**: Workers Cache serves the home page and theme previews without running the Worker. A route is cached only
  if it sets `Cache-Control`; `app/server.ts` marks everything else `no-store`. The home page HTML is shared by all
  visitors, so it never contains session data.
- **Errors**: production reports browser and Worker errors to PostHog.
- **Theme sync**: the `zed-themes-sync` Workflow runs at 08:00 and 20:00 UTC. It reads theme extensions from the Zed API
  and their theme files from GitHub. To run it by hand, use `pnpm exec wrangler workflows trigger zed-themes-sync`,
  with `--local --port 3000` for the dev server.

## Deploying

Merging to `main` applies D1 migrations and deploys the Worker with the variables and secrets from varlock. Each deploy
replaces the ones on the Worker, so change them in 1Password and not in the Cloudflare dashboard. A deploy fails while a
required one is missing.

The GitHub repository needs the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Its `production` environment,
limited to `main`, needs `OP_SERVICE_ACCOUNT_TOKEN`, a 1Password service account that can read the Environment. For
readable stack traces in PostHog, also add the secret `POSTHOG_PERSONAL_API_KEY` and the variable `POSTHOG_PROJECT_ID`
there.

Add the `preview` label to a pull request to deploy it with its own URL and the preview database. Previews use the
Clerk development keys from GitHub and never load 1Password. The sync does not update the preview database.
