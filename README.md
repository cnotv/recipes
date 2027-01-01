# Recipe Collection Vue App

A modern Vue 3 application with TypeScript that displays a multilingual recipe collection with pagination support. This app can dynamically load any JSON recipe files and display them in multiple languages.

## Features

- **Multi-language Support**: Display recipes in English, German, Japanese, and Thai
- **Pagination**: Navigate through recipes with easy-to-use pagination
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Recipe Details**: View detailed recipe information with step-by-step instructions and images
- **Shared Votes**: Start a vote at `/vote/new`, share the `/vote/<id>` link, and watch the tallies move live (Server-Sent Events); needs the server, so the static preview shows a notice instead
- **SQLite Backed**: A small TypeScript server stores the recipes and serves them under `/api`

## Adding New Recipes

Recipes live in a SQLite database. The files in `server/seed/recipes/` are imported once, when the
database has no recipes yet. A file has this structure:

```json
{
  "url": "https://example.com/recipe-url",
  "languages": {
    "en": {
      "title": "Recipe Title in English",
      "ingredients": ["Ingredient 1", "Ingredient 2"],
      "steps": [{ "image": "optional-image-url.jpg", "content": "Step description" }]
    },
    "de": {
      "title": "Recipe Title in German",
      "ingredients": ["German ingredients..."],
      "steps": [{ "content": "German instructions..." }]
    }
  }
}
```

The Netlify build (`pnpm build:static`) writes JSON from the same files, so a new file shows up there too.

## Submitting recipes

`/submit` takes a recipe link. The server reads its schema.org `Recipe` JSON-LD, or asks an OpenRouter free model to extract the
recipe when the page has none, translates it into en, de, jp and th, and holds it as pending. `/admin` lists pending recipes for
approval or rejection (a rejected link is never imported twice). Signing in there also shows the OpenRouter catalogue: the chosen
model is stored in the database and applies to the next import, without a restart.

| Variable | Purpose |
| --- | --- |
| `OPENROUTER_API_KEY` | Enables model extraction and translation. At every start the server also translates published recipes that lack a site language, once, in the background (`pnpm backfill-translations` does the same by hand). Without it JSON-LD pages still import, untranslated. |
| `OPENROUTER_MODEL` | Fallback model, default `google/gemma-4-31b-it:free` (262k context); `/admin` overrides it. Free model ids rotate; see https://openrouter.ai/api/v1/models. |
| `RECIPES_ADMIN_TOKEN` | 16 characters or more; signs in `/admin`. Unset disables admin. |
| `RECIPES_TRUST_PROXY` | `true` behind the reverse proxy, so the per address rate limit uses the address the proxy appended. |

Limits: 5 submissions per address per hour, 10 admin sign in attempts per 15 minutes, pages up to 5 MB and 10 seconds, public
addresses only. The Netlify preview has no server, so `/submit` shows a notice there.

### Blocked sites

A suggested link whose import fails stays in `/admin` under "Suggested links", to add or dismiss. Some sites answer the server
with a refusal but not a home connection, so such a recipe is fetched on your own computer and sent to the server, where it
waits for approval like any other:

```bash
RECIPES_SERVER_URL=https://your-domain pnpm add-recipe 'https://www.justonecookbook.com/instant-pot-honey-spare-ribs/'
```

Put `RECIPES_ADMIN_TOKEN` (and, if you like, `RECIPES_SERVER_URL`, default `http://localhost:4330`) in the untracked `.env`.
The page and its cover picture are fetched locally; translation runs on the server.

To import a link that is already in the collection again, for example after an importer fix, add `--replace`. The old copy is
removed only when the new one is ready, and the new one waits for approval again.

## Legal pages and pictures

`/impressum` and `/datenschutz` print the data in `src/legal/operator.ts`; no page links to them. Every value there is a bracketed placeholder until the
owner fills it in; a bracket on the live site is a gap. Recipe pictures are copied to `RECIPES_MEDIA_DIR` (default `media`
next to the database, so inside the data volume) and served from `/media`; no page loads anything from another site, and
there is no consent banner because only strictly necessary storage is used.

## Development

```bash
# Install dependencies
pnpm install

# Start the API (port 4330) and the UI (port 5173)
pnpm dev

# Build the UI, then serve it and /api from one process
pnpm build && pnpm start
```
    "en": {
      "title": "Recipe name",
      "ingredients": ["10g of ingredient X"],
      "steps": [
        {
          "image": "path or data64",
          "content": "the step instruction here"
        }
      ]
    },
    "de": {
      "title": "Recipe name in German",
      "ingredients": ["10g of ingredient X"],
      "steps": [
        {
          "image": "path or data64", 
          "content": "the step instruction in German"
        }
      ]
    }
    // ... other languages (jp, th)
  }
}
```

## Getting Started

### Prerequisites

- Node.js (version 20.19.0 or higher recommended)
- pnpm 10 (`corepack enable` picks the version from `package.json`)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

### Development

Start the development server:
```bash
pnpm dev
```

The application will be available at `http://localhost:5173`; it proxies `/api` to the server on port 4330.

### Building for Production

```bash
pnpm build && pnpm start        # one process on http://localhost:4330
docker compose up --build --wait  # same, in a container on 127.0.0.1:4330
pnpm build:static                # data free build for Netlify previews
```

### Checks

```bash
pnpm lint --max-warnings 0
pnpm typecheck
pnpm test
```

CI runs the same three on every pull request and on pushes to `main`. Agent rules live in
`AGENTS.md`.

## Deploy to the cloud

Every push to `main` runs CI, then the deploy shared by every project, in [cnotv/gateway](https://github.com/cnotv/gateway): it builds
the image, copies `docker-compose.cloud.yml` and the settings to the server, starts the new version, and goes back to the
previous one when the site does not answer. To roll back by hand, run `Deploy` with the tag of an earlier image. The existing reverse proxy serves the domain over HTTPS and
forwards it to the port published on the server. The job is skipped while the `RECIPES_DOMAIN` variable is unset.

Set these by hand, in this order (Settings, Secrets and variables, Actions):

1. Pick a free port on the server (`ss -tlnp`).
2. DNS: an `A` record for the domain pointing at the server.
3. The proxy entry: the domain forwards to `127.0.0.1:<port>`, with a certificate and the `Host` header passed through.
   If the proxy runs in Docker, set `RECIPES_PUBLISH_ADDRESS` to the Docker bridge address instead.
4. Secrets: the server secrets that every project shares, which gateway's README lists with the command that sets
   them, then `OPENROUTER_API_KEY`, `RECIPES_ADMIN_TOKEN`.
5. Variables: `RECIPES_PUBLISH_PORT`, `OPENROUTER_MODEL`, optionally `RECIPES_PUBLISH_ADDRESS`,
   and last `RECIPES_DOMAIN`, because setting it switches the job on.
6. An off-server copy of the backups.

The workflow writes `.env` on the server, over SSH, from these, with `RECIPES_ALLOWED_HOSTS` derived from the domain. After the start it runs
`scripts/smoke-test.sh https://<domain>`; the same script runs against the cloud compose file in CI.

The database lives in the `recipes_app-data` volume. The `backup` service writes a consistent copy to the
`recipes_app-backups` volume at 03:00 UTC and keeps 14 days. It protects against a damaged database, not a lost
server. Restore:

```sh
cd "$DEPLOY_DIRECTORY"
docker compose --file docker-compose.cloud.yml stop app
docker compose --file docker-compose.cloud.yml run --rm --no-deps --entrypoint sh backup -c '
  cp /backups/recipes.db.<date> /data/recipes.db &&
  rm -f /data/recipes.db-wal /data/recipes.db-shm &&
  chown "$(stat -c %u:%g /data)" /data/recipes.db'
docker compose --file docker-compose.cloud.yml start app
```

## Project Structure

```
src/
├── components/
│   ├── RecipeCard.vue      # Individual recipe card component
│   ├── RecipeModal.vue     # Detailed recipe view modal
│   └── Pagination.vue      # Pagination controls
├── types/
│   └── Recipe.ts          # TypeScript interfaces
├── App.vue                # Main application component
└── main.ts               # Application entry point

server/                    # Hono API, SQLite migrations, seed recipes
scripts/                   # Recipe metadata helpers, static data build
```

## Design

The design source is the Figma file [Recipes UI Kit](https://www.figma.com/design/EBtTaKaR1l2TwkdaOjplf8).
It has three pages: **Foundations** (variables and design notes), **Components** (icons,
Button, IconButton) and **Screens** (captured from the running code, see below).

**Variable collections** (each variable carries a web code syntax such as
`var(--color-bg-surface)`, so the Vue tokens can be exported from the file):

| Collection | Names | Notes |
| --- | --- | --- |
| Primitives | `neutral/*`, `indigo/*`, `matcha/*`, `saffron/*`, `berry/*` | Raw colour scales, hidden from pickers |
| Color | `color/bg/*`, `color/text/*`, `color/border/*` | Semantic, aliases to Primitives, one mode (Light) |
| Spacing | `space/0` to `space/16` | 4px steps |
| Radius | `radius/sm` to `radius/full` | 6, 10, 16, 24, 999 |
| Size | `size/control-*`, `size/icon-*`, `size/avatar-*`, `size/border*` | Control, icon and stroke sizes |
| Typography | `font/family/*`, `font/size/*`, `font/line/*` | Font families, sizes and line heights |

**Text styles** (bound to the typography variables): `display/4xl`, `heading/3xl`,
`heading/2xl`, `heading/xl`, `body/lg`, `body/md`, `body/sm`, `label/md`, `label/sm`,
`caption/xs`. There is also one effect style, `shadow/raised`.

**Direction.** The current look comes from the Designo file "Recipe Collection: redesign": white,
ink and one blue, Plus Jakarta Sans (self-hosted, never loaded from Google) for headings and body,
cuisine chips instead of a dropdown, and one picture shape on every card. `src/ui/tokens.css` is
the source for the values; the Figma tables above describe the earlier kit's structure. Success and
danger keep their own colours.

**Decisions**
- The kawaii theme switcher is dropped. Four gradient and emoji themes multiply the token
  surface, make contrast hard to guarantee, and cannot be expressed as one coherent set of
  semantic tokens. The site has one brand, in light and dark.
- Dark mode is defined in code (issue 4), not in Figma, because the Figma Starter plan allows
  one variable mode per collection.
- The rest of the UI kit and all screens are built in Vue first and captured into the
  Screens page with `generate_figma_design` (issue 4), because the Figma tool quota on the
  Starter plan is spent.

## Technology Stack

- **Vue 3**: Progressive JavaScript framework
- **TypeScript**: Type safety and better development experience
- **Vite**: Fast build tool and development server
- **CSS**: Modern responsive styling

## Browser Support

This application supports all modern browsers that support ES2015+ features.
