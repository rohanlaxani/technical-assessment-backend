# Headless WordPress and Next.js assessment

This project implements the supplied assessment with the WordPress REST API and Next.js App Router. It offers a JSON-backed mock API for a quick frontend demo and a Docker WordPress/MySQL backend for real CMS editing. **The mock is not WordPress and alone does not meet the live WordPress backend requirement.**

## Requirements and quick demo

Install Node.js 20+ and npm. In PowerShell:

```powershell
cd C:\Users\Asus\Downloads\headless-wp-nextjs
npm ci
Copy-Item .env.example .env.local -Force
npm run dev:demo
```

Open `http://localhost:3000`. The mock REST API uses `http://localhost:8081/wp-json/wp/v2` and serves `wordpress/content-export.json`. Check it in a second terminal with `Invoke-RestMethod http://localhost:8081/wp-json/wp/v2/posts`. Keep the first terminal running.

If `.env.local` contains credentials you need, edit its `WORDPRESS_API_URL` to port 8081 instead of overwriting the file. Restart Next.js after changing environment variables. Run only one of the mock and Docker backends at a time.

If port 8081 is occupied, inspect the owner with `Get-NetTCPConnection -LocalPort 8081 -State Listen | Select-Object OwningProcess`, then `Get-CimInstance Win32_Process -Filter 'ProcessId=PID'`. Avoid stopping an unrelated service. For mock mode, use `$env:WP_PORT='8082'` and change `WORDPRESS_API_URL` in `.env.local` to port 8082 before restarting `npm run dev:demo`.

## Real WordPress with Docker

Stop the demo with `Ctrl+C` and start Docker Desktop. Then run:

```powershell
cd C:\Users\Asus\Downloads\headless-wp-nextjs
npm ci
Copy-Item .env.example .env.local -Force
docker compose -f wordpress/docker-compose.yml up -d
docker compose -f wordpress/docker-compose.yml logs -f wpcli
```

Wait for the seed script to finish; use `Ctrl+C` to leave the log view. From the project root, run `npm run dev`. WordPress admin is `http://localhost:8081/wp-admin` (`admin` / `admin_password`); Next.js is `http://localhost:3000`. Check WordPress with `Invoke-RestMethod http://localhost:8081/wp-json/wp/v2/posts`. If an old Docker volume has a different site URL, update it with WP-CLI or recreate that development volume after backing up needed content.

The sample admin password and example secrets are development placeholders. Set private values before deployment. Real WordPress draft preview requires a valid Application Password for a user permitted to read drafts; `demo-app-password` only works with the mock.

## Routes and verification

| Route | Purpose |
| --- | --- |
| `/` | Home, recent posts and case studies |
| `/blog` | Paginated blog and debounced search |
| `/blog/[slug]` | Full post, author and SEO metadata |
| `/blog/category/[slug]` | Category filter |
| `/projects`, `/projects/[slug]` | Case study archive and detail |
| `/api/preview` | Secret-protected draft preview |
| `/api/revalidate` | Secret-protected cache invalidation |

Test the webhook from PowerShell after starting Next.js (replace the secret with your value):

```powershell
$headers = @{ 'x-revalidation-secret' = 'super-secret-revalidate-token-change-me' }
$body = @{ postType = 'post'; slug = 'scaling-nextjs-app-router-headless-wordpress-isr' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/revalidate -Headers $headers -ContentType 'application/json' -Body $body
```

Mock draft URL: `http://localhost:3000/api/preview?secret=super-secret-preview-token-change-me&slug=upcoming-edge-personalization-guide&type=post`. URL-encode secrets containing reserved characters.

## Configuration and architecture

Copy `.env.example` to `.env.local`. `WORDPRESS_API_URL` is the REST base URL; `NEXT_PUBLIC_SITE_URL` sets canonical/Open Graph URLs; `REVALIDATION_SECRET` protects the webhook; `PREVIEW_SECRET` protects preview entry; `WORDPRESS_AUTH_USER` and `WORDPRESS_APP_PASSWORD` (or `WORDPRESS_AUTH_TOKEN`) authenticate draft reads. Keep secrets out of committed files. For real WordPress, match the webhook URL and secret in `wordpress/docker-compose.yml` to the frontend configuration.

REST was chosen because it is in WordPress core, exposes the CPT and registered meta with `show_in_rest`, and works with standard HTTP caching. `lib/wordpress.ts` centralizes calls and uses strict payload types from `lib/types.ts`; requests use embedded authors/media/terms where needed. Server Components render archives and details. The frontend includes `generateStaticParams`, `generateMetadata`, `next/image`, loading states, `notFound()`, HTML sanitization, 60-second fetch revalidation, and targeted secret-protected webhook invalidation. The server-side frontend calls generally do not require browser CORS.

Backend reproduction files: `wordpress/docker-compose.yml`; `wordpress/mu-plugins/headless-cms-setup.php` (CPT, fields, webhook); `wordpress/wp-cli-setup.sh` (categories, posts and case studies); `wordpress/content-export.json` (mock data); and `wordpress/acf-export.json` (field group). The mock can demonstrate frontend behavior; use Docker to demonstrate actual WordPress publishing and webhook behavior.

## Assessment status and scaling

Repository: https://github.com/rohanlaxani/technical-assessment-backend

The Docker seed imports featured images into the WordPress media library for six posts and three case studies; this import requires network access to Unsplash. The JSON mock remains a frontend demo and does not replace a running WordPress deployment. A live preview URL requires a publicly reachable WordPress API and hosting credentials; local-only `WORDPRESS_API_URL` values cannot serve a deployed Next.js site. For larger sites, limit build-time `generateStaticParams`, use image CDN/object storage and WordPress object caching, and monitor webhook delivery. Use a dedicated minimally privileged preview user.

Before submitting, run `npm run lint` and `npm run build`. Builds need the configured API reachable.
