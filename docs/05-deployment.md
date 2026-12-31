# Install, run and deploy

## Requirements

- **Node.js 22 or newer.** The app uses the built-in `node:sqlite` module
  rather than `better-sqlite3`, specifically so there is no native addon to
  compile and no C++ toolchain to install on Windows.
- Nothing else. No database server, no external services, no API keys.

## Local

```bash
git clone https://github.com/WeTechi/bangladesh-ai-workstation-business-plan.git
cd bangladesh-ai-workstation-business-plan
npm install
npm run dev
```

Open <http://localhost:3000>.

```bash
npm run build && npm start     # production build
npm test                       # 57 tests
npm run typecheck              # tsc --noEmit
npm run lint                   # eslint
```

## Configuration

Copy `.env.example` to `.env.local`. Both variables are optional.

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_PATH` | `./data/app.db` | Where the SQLite file lives. Created on first write |
| `DATABASE_URL` | unset | Only needed after migrating to PostgreSQL |

There are no secrets. `data/*.db` is gitignored.

## How state is stored

Assumptions live in the **browser** (`localStorage`), so the app is fully
usable with no database at all. "Save to server" in Settings writes the whole
working set to SQLite via `POST /api/scenarios`, so it can be picked up on
another machine. Anything loaded back is shape-checked before it is accepted —
a payload from an older version is rejected with a message rather than
rendering a broken dashboard.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/scenarios?name=working-set` | GET | Load a saved assumption set |
| `/api/scenarios` | POST | Save one (`{ name, payload }`) |
| `/api/health` | GET | Database reachability and saved sets |

## Deploying

**A machine you control** (recommended — the plan contains commercial detail):

```bash
npm ci && npm run build
npm start                      # listens on :3000
```

Put it behind nginx or Caddy with TLS. The SQLite file must live on persistent
storage.

**Vercel or similar**: works, but the filesystem is ephemeral, so the save and
load endpoints will not persist. Either accept browser-only state or migrate to
PostgreSQL first.

> There is **no authentication**. Anyone who can reach the port can read the
> plan and the pricing. Keep it on a private network or behind a reverse proxy
> that authenticates, and do not expose it publicly.

## Migrating to PostgreSQL

The schema in [`../db/schema.sql`](../db/schema.sql) is almost portable
already. Two changes:

```sql
-- SQLite                                    -- PostgreSQL
id INTEGER PRIMARY KEY AUTOINCREMENT   -->   id BIGSERIAL PRIMARY KEY
created_at TEXT DEFAULT CURRENT_TIMESTAMP -> created_at TIMESTAMPTZ DEFAULT now()
```

`ON CONFLICT(name) DO UPDATE` works identically in both.

Then replace [`../src/lib/db/sqlite.ts`](../src/lib/db/sqlite.ts) with a `pg`
implementation exposing the same three functions —
`saveAssumptionSet`, `loadAssumptionSet`, `listAssumptionSets`. Nothing else in
the application touches the database, which is why the interface is that
narrow.

Storing the payload as `JSONB` rather than `TEXT` would also allow querying
inside an assumption set, which becomes useful if several people start keeping
their own versions.

## Printing and PDF

Use the browser's print dialogue (there is a Print / PDF button on the
Projection and Pricing screens). The print stylesheet drops the sidebar, the
header and all buttons, and prevents cards from breaking across pages. Chart
animation is disabled throughout, so charts print filled rather than empty.

Add `?theme=dark` to the URL to print or screenshot in dark mode without
changing your own saved preference.
