# albumList

Small self-hosted web app for tracking and rating music albums with friends.

## Features

- Album list with sorting, ratings, controversy and infinite scroll
- Search Spotify for albums and add them with cover, artists, release date and genres
- Rate albums from 0 to 10, keep a listen-later list and recommend albums to other users
- Comments, rating history and per-user album lists
- User and artist pages
- Password login with server-side sessions, plus guest viewing
- Server-side Spotify metadata proxy (no Spotify token sent to the browser)

## Stack

- Node.js, Express 5 and EJS
- Plain browser JavaScript/CSS, no build step
- MariaDB
- nginx reverse proxy with rate limits and security headers
- Optional Cloudflare Tunnel via Docker Compose profile `tunnel`

## Configuration

Copy `.env.example` to `.env` and set:

| Variable | Description |
| --- | --- |
| `MYSQL_ROOT_PASSWORD` | MariaDB root password |
| `MYSQL_DATABASE` | Database name, e.g. `AlbumList` |
| `PROXY_BIND` | Host address for the proxy port, default `127.0.0.1` (set to a Tailscale IP to allow tailnet access) |
| `COOKIE_SECURE` | `true` by default; set `false` only for plain HTTP on a private network/Tailscale |
| `CLIENT_ID` | Spotify application client ID |
| `CLIENT_SECRET` | Spotify application client secret |
| `CLOUDFLARE_TUNNEL_TOKEN` | Optional, only for the `tunnel` Compose profile |

The app also reads two TLS files at startup:

- `app/.ssl/myserver.key`
- `app/.ssl/ssl.pem`

They are used for the internal connection between nginx and the app. 

## Run with Docker

```bash
docker compose up -d --build
```

- App UI through proxy: `http://localhost:8080`
- Direct app: `https://127.0.0.1:8000` (self-signed/internal certificate)
- App and proxy are bound to `127.0.0.1`; MariaDB is only reachable inside the Compose network.

On first start, MariaDB imports `data/schema.sql`. No seed data is included. The app also creates the `session` table at startup if it is missing.

Useful commands:

```bash
docker compose ps
docker compose logs -f app
docker compose logs -f proxy
```

After changing app code or frontend files, rebuild with `docker compose up -d --build app`. The files are copied into the image, so `restart` alone will not pick up changes. After changing `proxy/nginx.conf`, restart the proxy with `docker compose restart proxy`.

## Run locally

```bash
cd app
npm install
node server.js
```

The server loads `../.env` relative to `app/server.js`, expects MariaDB at host `db`, and requires the files under `app/.ssl/`. Docker Compose is the recommended setup.

## Public access

The default Compose setup only listens on localhost and is not publicly exposed.

For Cloudflare Tunnel, set `CLOUDFLARE_TUNNEL_TOKEN` in `.env` and run:

```bash
docker compose --profile tunnel up -d
```

In Cloudflare Zero Trust, point the tunnel public hostname at `http://proxy:80`. Cloudflare terminates HTTPS at the edge. This requires a domain managed by Cloudflare (not a No-IP hostname such as `*.ddns.net`). Cloudflare Access is recommended to limit who can reach the login page.

If exposing the app directly instead, put a TLS-terminating reverse proxy in front of the local proxy on port `8080` and only expose HTTPS port `443`. Do not expose the app on port `8000` or MariaDB directly.

## Security notes

- Mutations require a valid server-side session; the user id comes from the session, not the request body.
- Session cookie is `HttpOnly; Secure; SameSite=Lax` with a 30-day expiry and is revoked on logout.
- Login attempts are limited per IP by the app (10 attempts / 15 minutes) and by nginx (`/api/login` rate limit).
- All user-controlled SQL values are parameterized; `orderBy`/`orderDir` are whitelisted and pagination values are sanitized.
- The Spotify token stays on the server. `/api/spotify/album/:id` and `/api/spotify/artist/:id` require a session; `/api/getAccessToken` is removed and blocked by nginx.
- `proxy/nginx.conf` adds rate limits, connection limits, HSTS, CSP and other security headers.
- Passwords are stored as salted scrypt hashes in MariaDB; legacy plaintext rows are hashed on startup.
- Password login only; there is no 2FA.

## Routes

Pages: `/`, `/album/:albumId`, `/user/:userId`, `/edit/:albumId`, `/logs`, `/users`, `/artists`, `/artist/:artistId`, `/stats` (link hidden in nav), `/login`.

Selected API routes:

- `POST /api/login`, `POST /api/logout`
- `GET /api/loadAlbums`, `/api/loadUserAlbums`, `/api/loadLogAlbums`, `/api/loadArtists`, `/api/loadArtistAlbums`, `/api/loadUserRemembers`, `/api/loadUserRecommends`
- `GET /api/searchAlbum`, `/api/spotify/album/:id`, `/api/spotify/artist/:id`
- Mutations: `/api/insertAlbum`, `/api/rateAlbum`, `/api/updateAlbum`, `/api/rememberAlbum`, `/api/removeRemember`, `/api/recommendAlbum`, `/api/removeRecommend`, `/api/commentAlbum`

## Database

Schema lives in `data/schema.sql`. Main tables:

- `user` — accounts and rating normalization
- `session` — server-side login sessions
- `album`, `artist`, `albumToArtist`
- `rating` — append-only rating history; the latest row per user/album is the current rating
- `remember` — listen-later list
- `recommend` — album recommendations between users
- `comment` — album comments

Average and fair-average ratings, controversy and artist lists are computed in queries in `app/server.js`. `data/insertAlbums/insertAlbums.py` is the one-off script used to import the original album list.

## Project layout

```text
app/
  server.js              Express routes, queries and helpers
  public/                EJS pages, browser JS and CSS
  Dockerfile
  .ssl/                  local TLS key/cert (ignored)
data/
  schema.sql             MariaDB schema
  Dockerfile             MariaDB image with schema import
  insertAlbums/          original import script
proxy/
  nginx.conf             reverse proxy config
docker-compose.yml       db, app, proxy and optional cloudflared
.env.example             environment template
```

There is no test suite, linter or build step.
