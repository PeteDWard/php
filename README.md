# PHP Notes Example

A framework-free PHP API with a React UI, running entirely in Docker. Neither PHP nor Node needs to be installed on the host.

## About this project

This is one of three versions of the same notes app, built to compare stacks side by side. Each has the same features (notes with a TipTap rich-text editor that autosaves) and the same React UI layout, with a different back end:

- [TanStack Start + Drizzle](https://github.com/PeteDWard/tanstack-notes-example): TypeScript end to end, with server functions instead of a separate API
- [ASP.NET Core 10 + Dapper](https://github.com/PeteDWard/csharp-dapper-notes-example): a C# minimal API, with plain SQL migrations applied by DbUp
- **Plain PHP 8.5 + PDO** (this repo): no framework, with its own router and migration script

All three run entirely in Docker on Postgres 18.

## Start

```bash
cp .env.example .env
docker compose up
```

Open <http://localhost:7040>. Startup applies migrations and runs Apache and the Vite dev server. React changes hot reload, and PHP changes apply on the next request. The first start takes a little longer while images build and packages download.

| Service | Runs | Host port |
| --- | --- | --- |
| `web` | React on the Vite dev server | 7040 |
| `api` | PHP 8.5 on Apache | 7041 |
| `db` | Postgres 18 | 5434 |

Vite's log says `localhost:5173`, but that's the port inside the container. Use 7040 from the host.

## Everyday commands

Run these from this folder.

| Task | Command |
| --- | --- |
| Stop | `docker compose down` |
| Stop and delete the database | `docker compose down -v` |
| Apply migrations | `docker compose exec api php migrate.php` |
| Add an npm package | `docker compose exec web npm install <package>` |
| Type check the UI | `docker compose exec web npm run typecheck` |
| Follow the API logs | `docker compose logs -f api` |
| Call the API directly | `curl http://localhost:7041/api/notes` |
| Open a `psql` shell | `docker compose exec db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'` |
| Rebuild after changing `api/Dockerfile` | `docker compose up --build` |

Desktop database tools can connect to `localhost:5434` with the credentials in `.env`.

## How a request flows

| File | Role |
| --- | --- |
| `web/src/notes/view.tsx` | The page's markup |
| `web/src/notes/viewstate.ts` | A hook holding the notes, form state and actions |
| `web/src/notes/editor.tsx` | The TipTap rich-text editor for each note's body, which autosaves |
| `web/src/notes/endpoints/` | One `fetch` call per API operation |
| `web/src/notes/models/note.ts` | The `Note` type, matching the API's JSON |
| `web/src/shared/http.ts` | The `fetch` wrapper every feature uses |
| `web/vite.config.ts` | Forwards `/api` requests from the Vite server to Apache |
| `api/public/.htaccess` | Sends every request to `index.php` |
| `api/public/index.php` | The router and HTTP responses |
| `api/src/NoteRepository.php` | The SQL, which PDO runs, and the `Note` class |
| `api/src/database.php` | The PDO connection |
| `api/migrate.php` | Applies new files from `api/migrations/` |

Each UI feature gets its own folder under `web/src/`, laid out like `notes/`.

## Changing the database

1. Add a new file to `api/migrations/`, such as `0002_add_due_date.sql`. Files run in name order.
2. Update the SQL and the `Note` class in `api/src/NoteRepository.php` to match, and the `Note` type in `web/src/notes/models/note.ts`. Nothing checks that the two match.
3. Run `docker compose exec api php migrate.php`. Migrations also run each time the stack starts, and applied files are recorded in the `migrations` table.

Don't edit a migration that has already run, because it won't run again.
