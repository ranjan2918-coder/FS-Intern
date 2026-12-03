# Authentication API

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `MONGO_URI` and a long, random `JWT_SECRET`.
3. Start MongoDB, then run `npm run dev` (or `npm start`).

The API listens on port `4000` by default. Override it with `PORT`.

## Endpoints

- `POST /api/auth/register` — JSON body: `{ "name": "...", "email": "...", "password": "..." }`. Passwords must be at least 8 characters.
- `POST /api/auth/login` — JSON body: `{ "email": "...", "password": "..." }`.
- `GET /api/auth/me` — requires `Authorization: Bearer <token>`.

Register and login return a JWT and the user's public profile.
