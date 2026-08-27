# PM Grid web

Hosted Next.js shell for PM Grid. Google login, personal and team boards, invite links. The OSS canvas editor is not rewritten here.

## Local

```bash
cp .env.example .env.local
# fill NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Required public env:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Google OAuth client id/secret go in the Supabase dashboard, not in this repo. See `BLOCKERS.md`.

## Schema

SQL lives in `supabase/migrations/`. It was also applied to project `rccewveplhbgkhrxloui` (`PM grid`).
