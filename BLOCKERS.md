# Blockers for live Google login tonight

Code, schema, and RLS are in this repo. The live Supabase project `PM grid` (`rccewveplhbgkhrxloui`, `ap-northeast-2`) already has the migration applied.

Google 클라이언트 id/secret은 이 VM에서 만들 수 없습니다. 값은 채팅에 적지 마세요.

Vercel 팀 THUV에 프로덕션 배포를 올렸습니다. 프로젝트 이름 `pm-grid-live`, URL은 `https://pm-grid-live-thuv.vercel.app` 입니다. GitHub 자동 배포 연결은 대시보드에서 레포 `THRILLUV/PM_Grid-web` → Production 브랜치 `main`으로 붙이세요.

## Env keys (Vercel + local `.env.local`)

| Key | Where | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel + Next | No. Use `https://rccewveplhbgkhrxloui.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Vercel + Next | No. Dashboard → Project Settings → API Keys (`sb_publishable_...`) |
| `NEXT_PUBLIC_SITE_URL` | optional | No. Production origin `https://pm-grid-live-thuv.vercel.app` |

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
- `https://pm-grid-live-thuv.vercel.app`

Authorized redirect URIs:

- `https://rccewveplhbgkhrxloui.supabase.co/auth/v1/callback`

### Supabase → Authentication → URL Configuration

Site URL:

- Production: `https://pm-grid-live-thuv.vercel.app`
- Local: `http://localhost:3000`

Redirect URLs allow list:

- `http://localhost:3000/auth/callback`
- `http://localhost:3000/auth/callback?**`
- `https://pm-grid-live-thuv.vercel.app/auth/callback`
- `https://pm-grid-live-thuv.vercel.app/auth/callback?**`

Then enable the Google provider with the client id/secret from Google Cloud.

## After the keys exist

1. Put the two `NEXT_PUBLIC_SUPABASE_*` values on the Vercel project.
2. Redeploy.
3. Open `/login`, check age/terms/privacy, tap Google. There are no email/password fields.
