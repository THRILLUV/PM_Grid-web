# Blockers for live Google login tonight

Code, schema, and RLS are in this repo. The live Supabase project `PM grid` (`rccewveplhbgkhrxloui`, `ap-northeast-2`) already has the migration applied.

Google client id/secret cannot be created from this VM. A Vercel project was not created from here either. Do not invent credentials.

## Env keys (Vercel + local `.env.local`)

| Key | Where | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel + Next | No. Use `https://rccewveplhbgkhrxloui.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Vercel + Next | No. Dashboard → Project Settings → API Keys (`sb_publishable_...`) |
| `NEXT_PUBLIC_SITE_URL` | optional | No. Production origin, e.g. `https://<project>.vercel.app` |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel server only | Yes. Dashboard → API Keys (`service_role` or `sb_secret_...`). Never `NEXT_PUBLIC_`. `getUser()` 확인 후 서버 service-role INSERT에 필요. |

Google secrets stay in **Supabase Auth**, not in Next.js:

| Key | Where |
| --- | --- |
| Google OAuth Client ID | Supabase → Authentication → Sign In / Providers → Google |
| Google OAuth Client Secret | same page |

Do not commit `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, or the Supabase service role key.

## Redirect URLs

### Google Cloud → OAuth 2.0 Web client

Authorized JavaScript origins:

- `http://localhost:3000`
- `https://<your-vercel-domain>`

Authorized redirect URIs:

- `https://rccewveplhbgkhrxloui.supabase.co/auth/v1/callback`

### Supabase → Authentication → URL Configuration

Site URL:

- Production: `https://<your-vercel-domain>`
- Local: `http://localhost:3000`

Redirect URLs allow list:

- `http://localhost:3000/auth/callback`
- `http://localhost:3000/auth/callback?**`
- `https://<your-vercel-domain>/auth/callback`
- `https://<your-vercel-domain>/auth/callback?**`

Then enable the Google provider with the client id/secret from Google Cloud.

## After the keys exist

1. Put the two `NEXT_PUBLIC_SUPABASE_*` values on the Vercel project. Add `SUPABASE_SERVICE_ROLE_KEY` as a server-only secret (not `NEXT_PUBLIC_`).
2. Redeploy.
3. Open `/signup`, check required terms/privacy/14+, tap Google. `/login` is Google only. There are no email/password fields.
