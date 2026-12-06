# backend-assessment

A Next.js App Router frontend for a headless WordPress blog and case study site. Published content comes from the WordPress REST API. The repository also includes a small mock API for a quick local UI demo.

## Run the demo locally

Install Node.js 20 or later. Run these commands **one at a time** in a terminal:

```powershell
git clone https://github.com/rohanlaxani/technical-assessment-backend.git
```

Downloads the project.

```powershell
cd technical-assessment-backend
```

Moves into the project folder.

```powershell
npm ci
```

Installs the exact dependencies in `package-lock.json`.

```powershell
Copy-Item .env.example .env.local
```

Creates your local configuration. `.env.local` is ignored by Git.

```powershell
npm run dev
```

Starts Next.js at **http://localhost:3000** and the sample REST API at **http://localhost:8081** together. Open `/blog` and select any article to see its detail page. The published sample content is also bundled into the app, so those pages remain available if the local API temporarily stops. Keep this terminal running while you browse.

The mock shows the interface and API integration, but it is **not a WordPress installation**. Use the next section to run the real CMS.

## Run with real WordPress

Install Docker Desktop and start it. Stop the demo with `Ctrl+C`, then run these commands from the project folder, one at a time:

```powershell
docker compose -f wordpress/docker-compose.yml up -d
```

Starts WordPress, MySQL, and the WP-CLI seed job. The seed creates six posts in three categories, three case studies with custom fields, and featured media. Image import needs internet access.

```powershell
docker compose -f wordpress/docker-compose.yml logs -f wpcli
```

Wait for `WordPress Headless CMS setup complete!`, then press `Ctrl+C` to leave the log view.

```powershell
npm run dev:wordpress
```

Starts the frontend against WordPress without starting the mock API. Visit **http://localhost:3000/blog**. WordPress admin is **http://localhost:8081/wp-admin**; the sample development login is `admin` / `admin_password`. Change this before exposing WordPress publicly.

Run only one backend on port 8081 at a time. If real WordPress content is missing, check **http://localhost:8081/wp-json/wp/v2/posts** and restart Next.js after changing its environment variables. The bundled fallback covers sample published content when no WordPress URL is configured or the configured API hostname is `localhost` or `127.0.0.1`.

## Where to add `WORDPRESS_API_URL`

`WORDPRESS_API_URL` is a URL, not an API key. For local development, put it in **`.env.local` in the repository root**, beside `package.json`:

```dotenv
WORDPRESS_API_URL=http://localhost:8081/wp-json/wp/v2
SITE_URL=http://localhost:3000
```

The example file already contains these local values. Public posts do not need WordPress credentials. Draft preview uses `WORDPRESS_AUTH_USER` and a real `WORDPRESS_APP_PASSWORD` or `WORDPRESS_AUTH_TOKEN`, plus `PREVIEW_SECRET`.

For this Vercel deployment, the frontend value is `SITE_URL=https://backend-task-jade.vercel.app`. `SITE_URL` is read on the server and is not sent to browser code as an environment variable. `WORDPRESS_API_URL` must point to a **public WordPress installation**, such as `https://your-wordpress-domain.example/wp-json/wp/v2`; the Vercel frontend URL is not a WordPress API URL. `localhost` on Vercel is not your computer. Add a real WordPress URL and secrets in Vercel's project environment settings when the backend is hosted, then redeploy. Until then, the site displays clearly documented bundled sample content.

## What is included

| Feature | Location |
| --- | --- |
| Paginated posts and search | `/blog` |
| Article content, author, image, SEO metadata | `/blog/[slug]` |
| Article view count | `/blog/[slug]` and `/api/views` |
| Category filtering | `/blog/category/[slug]` |
| Case studies and custom fields | `/projects` and `/projects/[slug]` |
| Secret protected draft preview | `/api/preview` |
| Secret protected cache revalidation | `/api/revalidate` |

`lib/wordpress.ts` centralizes typed REST requests. The frontend uses `next/image`, sanitized WordPress HTML, `generateMetadata`, `generateStaticParams`, loading states, 60-second fetch revalidation, and targeted webhook invalidation. The WordPress setup is in `wordpress/docker-compose.yml`, `wordpress/mu-plugins/headless-cms-setup.php`, and `wordpress/wp-cli-setup.sh`. The six full sample articles live in `wordpress/articles/` and are included in `wordpress/content-export.json` for the demo. The ACF field group is in `wordpress/acf-export.json`.

The article counter records one view per visitor and article within a 30-minute window. Real WordPress stores the total in post meta through a secret-protected route. The local sample displays **demo views** held in memory; those reset when the Next.js process restarts. Draft previews do not increment views.

REST was chosen because it is built into WordPress and supports the exposed case study post type and custom fields without an additional GraphQL service. The frontend asks for selected fields and embedded author, category, and media data.

## Check the project

```powershell
npm run lint
```

Checks the code with ESLint.

```powershell
npm run build
```

Builds the production frontend. With the default localhost URL, bundled sample content is used if no API is running. Configure a reachable WordPress URL to build from real CMS content.

## Submission links and current status

- Source: [GitHub repository](https://github.com/rohanlaxani/technical-assessment-backend)
- Live frontend: [backend-task-jade.vercel.app](https://backend-task-jade.vercel.app/)
- Live WordPress API: **not hosted**. The Vercel site displays bundled sample content. The repository includes the Docker WordPress setup, CPT and field registration, WP-CLI seed script, and exported sample data so the real integration can be reproduced locally. Do not describe the Vercel demo as a live WordPress backend.

The sample site deliberately falls back to bundled data until a public WordPress backend is connected. A temporary sandbox that expires is not used as the submission API.

## Production scaling

For a larger site, generate only a limited set of slugs at build time, use an image CDN and WordPress object cache, monitor webhook delivery, and use a minimally privileged WordPress user for previews.
