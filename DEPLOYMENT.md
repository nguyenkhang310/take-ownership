# Deploy to Vercel

Deploy from the **repository root**, with the FastAPI preset. `vercel.json`
sets the install/build commands, Singapore region, and a 60-second function limit.
The Python entrypoint is `backend.app.main:app`. The build compiles the React
frontend; FastAPI's frontend integration promotes its files and the seed images
to Vercel's CDN and supports direct navigation to React Router pages.

## Database and environment

Connect a **Neon PostgreSQL** database using Vercel Marketplace. Select its free
plan and Singapore region when available. Set these environment variables in the
Vercel project before deploying:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string supplied by Neon |
| `GEMINI_API_KEY` | Your Gemini key, stored as a sensitive variable |
| `GEMINI_MODEL` | `gemini-3.6-flash` |

Use separate databases or branches for production and preview deployments.
Keep the root directory at `./`; do not set it to `frontend/` because the
Python API and seed files must also be deployed. Do not prefix secrets with
`VITE_`, as that would include them in browser JavaScript.

The database creates its tables and seeds an empty catalog on first startup.
Existing orders, products and chats survive redeployment. `DATABASE_URL` is
required on Vercel; temporary filesystem SQLite is deliberately rejected.
Local development continues to use SQLite when no database URL is set.

## Commands

```sh
npx vercel login
npx vercel link
npx vercel integration add neon --name take-ownership-db --no-env-pull
npx vercel env add GEMINI_API_KEY production --sensitive
npx vercel env add GEMINI_MODEL production
npx vercel deploy --prod
```

Connect the GitHub repository in Vercel's project settings to deploy future
pushes to `main` automatically. The local `.env`, SQLite files and Vercel account
metadata are excluded from deployment uploads and from git.

## Verify after deployment

Check `/api/health`, all 10 products at `/api/products`, a product image, and
direct navigation to `/products/d01`, `/cart` and `/admin/chat`. Place a test order
and check it from admin; cancel it to restore stock. Check a chat response reports
`assistant_source: "gemini"`. Redeploy and confirm the order and chat still exist.

## Test PostgreSQL safely

Set `TEST_DATABASE_URL` in your shell environment and run `uv run pytest`.
The tests create a unique temporary schema and remove only that schema at the
end; the public/production tables are never seeded or dropped. Without this
variable, tests use a temporary SQLite file. An explicit `TO_DB_PATH` also takes
priority over `DATABASE_URL`, keeping local e2e tests isolated from production.
