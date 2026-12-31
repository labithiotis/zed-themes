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
2. Copy `.dev.vars.example` to `.dev.vars` and add your Clerk dev keys
3. Run `pnpm db:seed` to create the local database with a few themes
4. Run `pnpm dev` and open `http://localhost:3000`

`pnpm check` runs Biome, React Doctor, TypeScript and the unit tests. `pnpm test:e2e` runs Playwright against a
production build.

## How it works

The site is a [TanStack Start](https://tanstack.com/start) app on Cloudflare Workers, configured in `wrangler.jsonc`.

- **Data**: D1 stores themes, KV stores shared drafts and user preferences.
- **Caching**: Workers Cache serves the home page and theme previews without running the Worker. A route is cached only
  if it sets `Cache-Control`; `app/server.ts` marks everything else `no-store`. The home page HTML is shared by all
  visitors, so it never contains session data.
- **Theme sync**: the `zed-themes-sync` Workflow runs at 08:00 and 20:00 UTC. It reads theme extensions from the Zed API
  and their theme files from GitHub. To run it by hand, use `pnpm exec wrangler workflows trigger zed-themes-sync`,
  with `--local --port 3000` for the dev server.

## Deploying

Merging to `main` applies D1 migrations and deploys the Worker. Set each name under `secrets.required` in
`wrangler.jsonc` once with `pnpm exec wrangler secret put <NAME>`. A deploy fails while one is missing.

The GitHub repository needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, plus an optional `SENTRY_AUTH_TOKEN` for
readable stack traces.

Add the `preview` label to a pull request to deploy it with its own URL and the preview database. Previews read their
secrets from `pnpm exec wrangler preview base-config secret put <NAME>`. The sync does not update the preview database.
