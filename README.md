# TuneFlow

Music streaming web app with Google sign-in (Clerk), real-time chat, a "what friends are listening to" feed, and an admin panel for managing songs and albums.

## Stack

- **Client** (`client/`): React 18, TypeScript, Vite, Tailwind, shadcn/ui, Zustand, socket.io-client
- **Server** (`server/`): Node.js, Express, MongoDB (Mongoose), Socket.IO, Clerk, AWS S3 (media)

## Setup

Requirements: Node 18+, a MongoDB database, a Clerk app (Google OAuth enabled), an S3 bucket.

```bash
cp server/.env.example server/.env    # fill in values
cp client/.env.example client/.env    # fill in VITE_CLERK_PUBLISHABLE_KEY, VITE_API_URL
npm install --prefix server
npm install --prefix client
```

## Run (development)

```bash
npm run dev --prefix server   # http://localhost:8080
npm run dev --prefix client   # http://localhost:3000
```

## Deploy

Client and server deploy separately.

### Server → AWS Lightsail

```bash
# on the instance (Node 18+ installed)
git clone <repo> && cd TuneFlow/server
npm ci --omit=dev
cp .env.example .env   # NODE_ENV=production, CLIENT_URL=https://<your-app>.vercel.app
npm install -g pm2 && pm2 start index.js --name tuneflow-api && pm2 save && pm2 startup
```

Put nginx in front with HTTPS (Vercel is HTTPS, so the API must be too) and allow WebSocket upgrades:

```nginx
location / {
    proxy_pass http://localhost:8080;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    client_max_body_size 20m;
}
```

### Client → Vercel

- Root directory: `client`, framework preset: Vite
- Env vars: `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_API_URL=https://<your-api-domain>`
- `client/vercel.json` rewrites all routes to `index.html` so deep links work.
- Add the Vercel domain to Clerk's allowed origins.

### Media → S3

Admin uploads go to `S3_BUCKET` under `songs/`, `images/`, `albums/`. Objects must be publicly readable: either a bucket policy granting `s3:GetObject` on `arn:aws:s3:::<bucket>/*`, or a CloudFront distribution (set `S3_PUBLIC_URL` to its domain). The IAM user needs `s3:PutObject` and `s3:DeleteObject` on the bucket.

## Environment variables (`server/.env`)

| Name | Purpose |
|------|---------|
| `PORT` | Server port (client dev expects `8080`) |
| `NODE_ENV` | `development` or `production` |
| `DB_URL` | MongoDB connection string |
| `ADMIN_EMAIL` | Email of the Clerk user allowed into the admin panel |
| `CLIENT_URL` | Allowed client origin(s), comma-separated |
| `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk keys |
| `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | AWS credentials for S3 |
| `S3_BUCKET` | Bucket for uploaded audio and images |
| `S3_PUBLIC_URL` | Optional CloudFront/base URL for objects (defaults to the bucket URL) |

## API (`/api/v1`)

| Method | Path | Auth |
|--------|------|------|
| POST | `/auth/callback` | — (syncs Clerk user into MongoDB) |
| GET | `/users` | signed in |
| GET | `/users/messages/:userId` | signed in |
| GET | `/songs` | admin |
| GET | `/songs/featured`, `/songs/made-for-you`, `/songs/trending` | — |
| GET | `/albums`, `/albums/:albumId` | — |
| GET | `/stats` | admin |
| GET | `/admin/check` | admin |
| POST / DELETE | `/admin/songs`, `/admin/songs/:id` | admin |
| POST / DELETE | `/admin/albums`, `/admin/albums/:id` | admin |

## Socket events

The socket handshake carries the Clerk session token; the server derives the user from it.

- Client → server: `user_connected`, `update_activity { activity }`, `send_message { receiverId, content }`
- Server → client: `users_online`, `user_connected`, `user_disconnected`, `activities`, `activity_updated`, `receive_message`, `message_sent`, `message_error`
