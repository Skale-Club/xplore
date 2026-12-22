# Local development database (home lab)

Since 2026-12-22 Xplore develops against a local database on the owner's home lab. The
Supabase project `awivxwmnheshdelgzpzz` is **production** (it used to be shared with
development): never point a development checkout at it, and never copy its data into
development.

## The stack

It lives in `/DATA/AppData/dev-databases` on the home lab, shared with the other apps. All data is fictional.

| Container | What | Address inside the `opencode-browser` network |
|---|---|---|
| `dev-postgres` | PostgreSQL 17; role and database `xplore_dev` | `dev-postgres:5432` |
| `dev-rest-xplore` | PostgREST (the Supabase data API) | through `dev-auth` |
| `dev-storage-xplore` | Supabase Storage, files on disk (`checklist-images` bucket) | through `dev-auth` |
| `dev-auth-xplore` | GoTrue; only provides the legacy `auth` schema the migrations reference | through `dev-auth` |
| `dev-auth` | gateway: `/rest/v1`, `/storage/v1`, `/auth/v1` | `http://dev-auth:8005` |

PostgREST, Storage and GoTrue share one HS256 secret, which is also the app's
`SUPABASE_JWT_SECRET`, so the server-minted 60-second database JWT from
`docs/GOOGLE-IDENTITY.md` works exactly as designed. Nothing is published to the internet;
connection values are in `/DATA/AppData/dev-databases/app-xplore.env`, and the one-time
database steps in `xplore-setup.sql` next to it.

## Configuration

`.env.local` (git-ignored, already written in `/Workspace/Xplore`):

```
NEXT_PUBLIC_SUPABASE_URL=http://dev-auth:8005
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<anon key of the local stack>
SUPABASE_SECRET_KEY=<service key of the local stack>
SUPABASE_JWT_SECRET=<shared local HS256 secret>
DEV_DATABASE_URL=postgresql://xplore_dev:<password>@dev-postgres:5432/xplore_dev
CRON_SECRET=<random>
APP_ORIGIN=http://localhost:3000
NEXT_PUBLIC_FIREBASE_API_KEY / _AUTH_DOMAIN / _PROJECT_ID   public client config
```

## Data

- Schema: every file in `supabase/migrations/`, applied in order and recorded in
  `supabase_migrations.schema_migrations`.
- Catalog: `npm run games:import -- --skip-hltb` loads `content/games/*.json`
  (51 games on 2026-12-22). It is idempotent; `--skip-hltb` keeps it offline.
- Sample accounts (no Google identity bound): `curator@xplore.test`, whose UUID is the
  `created_by` in the content files, and `player@xplore.test`.

A new migration: apply it as `postgres` on `xplore_dev`, record it in the ledger, then run
`NOTIFY pgrst, 'reload schema';` so PostgREST sees the new columns. `supabase db push --linked`
targets production and needs the owner's OK.

## Limits

- Google sign-in uses the Firebase project's public config. Firebase accepts `localhost`; the
  preview address must be added to its authorized domains before signing in there.
- The browser cannot reach `dev-auth:8005`, so browser-side step-image uploads only work
  where that host resolves. Server-rendered pages and server actions work everywhere.
- Two catalog covers point at production Storage URLs (public, read-only images).
