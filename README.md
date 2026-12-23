# Sheba Circle

Sheba Circle is a community-service event platform for discovering, creating, joining, and managing local social development activities. It combines an editorial warm-community design with Better Auth authentication and a protected Express API.

## Live application

- **Live site URL:** https://sheba-circle-client.vercel.app
- **Live API:** https://sheba-circle-server.vercel.app
- **API health check:** https://sheba-circle-server.vercel.app/health

The production client and Express API are deployed on Vercel and share the `shebacircle` MongoDB database. The client exposes the public upcoming events pages and redirects unauthenticated visitors away from private pages with `/login?callbackUrl=...`; signed-in users stay on private pages across reloads.

## Main features

- Browse public upcoming community events with search and category filters.
- View complete event details, including participant counts and join status.
- Register or sign in with email/password or Google OAuth.
- Create, update, and delete community events owned by the signed-in user.
- Join upcoming events and review joined events in chronological order.
- View and update a personal profile name and profile image.
- Persist authentication across private-route refreshes.
- Use responsive layouts with light and dark themes.
- Submit validated event and profile forms with clear toast notifications and loading states.

## Technology stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn-style components backed by Base UI
- Better Auth with MongoDB adapter and JWT plugin
- Google OAuth
- MongoDB
- Express-based REST API in the separate server repository
- Sonner for notifications
- `next-themes` for theme switching

## Project structure

```text
src/app/                 App Router pages and routes
src/components/          Shared layout, event, profile, and home components
src/lib/                 Authentication, API, validation, and utility code
src/hooks/               Application hooks
public/images/community/ Community and gallery images
```

## Environment variables

Copy `.env.example` to `.env.local` and configure the appropriate local or production values:

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_API_URL` | Yes | Public Express API origin, for example `http://localhost:8000` locally. |
| `BETTER_AUTH_URL` | Yes | Server-side Better Auth origin; normally the deployed or local frontend URL. |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Yes | Browser-visible Better Auth origin. |
| `MONGODB_URI` | Yes | MongoDB connection URI used by Better Auth. |
| `MONGODB_DB_NAME` | Yes | Shared database name; use `shebacircle` with the server. |
| `BETTER_AUTH_SECRET` | Yes | Secret used by Better Auth for signing and encryption. |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth application client ID. |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth application client secret. |

Never commit `.env`, `.env.local`, secret values, MongoDB credentials, or OAuth credentials.

## Installation

Requirements:

- Node.js 20 or newer
- npm
- MongoDB Atlas or a compatible MongoDB deployment
- A running Sheba Circle API server
- Google OAuth credentials for social sign-in

```bash
git clone https://github.com/JamilurCodes/sheba-circle-client.git
cd sheba-circle-client
npm install
cp .env.example .env.local
```

Configure `.env.local` before starting the application. The server and client must use the same `MONGODB_DB_NAME`.

## Local development

Start the Express server from `sheba-circle-server`:

```bash
npm install
npm run dev
```

The API defaults to `http://localhost:8000`.

Start the client:

```bash
npm run dev
```

Open `http://localhost:3000`.

Useful validation and build commands:

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

## Visual preview

The interface uses community photography stored in `public/images/community/` for the hero, gallery, and event thumbnails. Image attribution is documented in `public/images/community/CREDITS.md`.

![Community plantation](public/images/community/gallery-plantation.jpg)

![Community volunteer event](public/images/community/gallery-volunteering.jpg)

## Deployment

The application is deployed at https://sheba-circle-client.vercel.app with the API at https://sheba-circle-server.vercel.app.

To deploy from source, host the Next.js application on Vercel or another Node-compatible host, configure every required environment variable in the hosting dashboard, and set:

- `BETTER_AUTH_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` to the exact public frontend origin.
- `NEXT_PUBLIC_API_URL` to the public Express API origin.
- `CORS_ORIGINS` on the server to include the exact frontend origin.
- Google OAuth authorized JavaScript origins and redirect URIs to match the deployed frontend.

Add `https://<deployed-frontend-origin>` to Google OAuth authorized JavaScript origins and `https://<deployed-frontend-origin>/api/auth/callback/google` to authorized redirect URIs so social sign-in completes on the live domain.

## Related repository

- Server: https://github.com/JamilurCodes/sheba-circle-server
