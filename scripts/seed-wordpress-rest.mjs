// Seeds a hosted WordPress site (no shell access needed) through the REST API with the
// sample content in wordpress/content-export.json: categories, authors, featured images,
// posts (including one draft for preview testing) and case studies with custom fields.
//
// Requirements on the WordPress site:
//   1. The "Headless CMS Setup" plugin is active (wordpress/headless-cms-setup.zip).
//   2. An administrator application password (Users -> Profile -> Application Passwords).
//
// Usage (PowerShell):
//   $env:WP_URL="https://your-site.example"; $env:WP_USER="admin"; $env:WP_APP_PASSWORD="xxxx xxxx ..."
//   $env:FRONTEND_URL="https://backend-task-jade.vercel.app"; $env:REVALIDATE_SECRET="same as Vercel"
//   npm run wp:seed
//
// Already existing slugs are skipped, so the script is safe to run again.
import { readFileSync } from "node:fs";

const siteUrl = (process.env.WP_URL || "").replace(/\/+$/, "");
const user = process.env.WP_USER;
const appPassword = process.env.WP_APP_PASSWORD;

if (!siteUrl || !user || !appPassword) {
  console.error("Set WP_URL, WP_USER and WP_APP_PASSWORD. See the comment at the top of this script.");
  process.exit(1);
}

const api = `${siteUrl}/wp-json/wp/v2`;
const auth = `Basic ${Buffer.from(`${user}:${appPassword.replace(/\s+/g, "")}`).toString("base64")}`;
const content = JSON.parse(readFileSync(new URL("../wordpress/content-export.json", import.meta.url), "utf8"));

async function wp(path, { method = "GET", body, headers = {} } = {}) {
  const isJson = body !== undefined && !(body instanceof Uint8Array);
  const res = await fetch(`${api}${path}`, {
    method,
    headers: {
      Authorization: auth,
      Accept: "application/json",
      ...(isJson ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: isJson ? JSON.stringify(body) : body,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`${method} ${path}: HTTP ${res.status}, response is not JSON (is ${siteUrl} a WordPress site?)`);
  }
  if (!res.ok) {
    throw Object.assign(new Error(`${method} ${path}: HTTP ${res.status} ${data?.code ?? ""} ${data?.message ?? ""}`), {
      status: res.status,
      code: data?.code,
    });
  }
  return data;
}

const findBySlug = async (route, slug) =>
  (await wp(`/${route}?slug=${encodeURIComponent(slug)}&status=publish,draft,pending,private,future&context=edit&_fields=id`))[0]?.id;

// 1. Preconditions
const me = await wp("/users/me?context=edit&_fields=id,name,roles");
console.log(`Signed in as ${me.name} (${me.roles.join(", ")})`);
try {
  await wp("/types/case_study");
} catch {
  console.error("The case_study post type is missing. Upload and activate wordpress/headless-cms-setup.zip first.");
  process.exit(1);
}

// 2. Integration settings (optional)
const settings = {};
if (process.env.FRONTEND_URL) {
  const frontend = process.env.FRONTEND_URL.replace(/\/+$/, "");
  settings.headless_frontend_url = frontend;
  settings.headless_revalidate_url = `${frontend}/api/revalidate`;
}
if (process.env.REVALIDATE_SECRET) settings.headless_revalidate_secret = process.env.REVALIDATE_SECRET;
if (Object.keys(settings).length) {
  await wp("/settings", { method: "POST", body: settings });
  console.log(`Saved integration settings: ${Object.keys(settings).join(", ")}`);
}

// 3. Pretty permalinks are required for /wp-json on many hosts; warn if they are off.
const root = await fetch(`${siteUrl}/wp-json/`).catch(() => null);
if (!root?.ok) console.warn("Warning: /wp-json/ is not reachable. Set Settings -> Permalinks to 'Post name'.");

// 4. Categories
const categoryIds = new Map();
for (const category of content.categories) {
  let id = (await wp(`/categories?slug=${category.slug}&_fields=id`))[0]?.id;
  if (!id) {
    id = (await wp("/categories", {
      method: "POST",
      body: { name: category.name, slug: category.slug, description: category.description },
    })).id;
    console.log(`Created category ${category.slug}`);
  }
  categoryIds.set(category.id, id);
}

// 5. Authors (falls back to the signed-in user if users cannot be created)
const authorIds = new Map();
for (const author of content.authors) {
  let id = (await wp(`/users?slug=${author.slug}&context=edit&_fields=id`).catch(() => []))[0]?.id;
  if (!id) {
    try {
      id = (await wp("/users", {
        method: "POST",
        body: {
          username: author.slug,
          name: author.name,
          first_name: author.name.split(" ")[0],
          last_name: author.name.split(" ").slice(1).join(" "),
          nickname: author.name,
          slug: author.slug,
          email: `${author.slug}@example.com`,
          description: author.description,
          roles: ["author"],
          password: `${crypto.randomUUID()}A1!`,
        },
      })).id;
      console.log(`Created author ${author.name}`);
    } catch (error) {
      console.warn(`Could not create author ${author.name} (${error.message}); using ${me.name}.`);
      id = me.id;
    }
  }
  authorIds.set(author.id, id);
}

// 6. Featured images
const mediaIds = new Map();
async function uploadImage(image, slug) {
  if (!image?.url) return undefined;
  if (mediaIds.has(image.url)) return mediaIds.get(image.url);
  const fileSlug = `${slug}-featured`;
  const existing = (await wp(`/media?slug=${fileSlug}&_fields=id`))[0]?.id;
  if (existing) {
    mediaIds.set(image.url, existing);
    return existing;
  }
  const download = await fetch(image.url);
  if (!download.ok) throw new Error(`Image download failed (${download.status}): ${image.url}`);
  const bytes = new Uint8Array(await download.arrayBuffer());
  const media = await wp("/media", {
    method: "POST",
    body: bytes,
    headers: {
      "Content-Type": download.headers.get("content-type") || "image/jpeg",
      "Content-Disposition": `attachment; filename="${fileSlug}.jpg"`,
    },
  });
  await wp(`/media/${media.id}`, { method: "POST", body: { alt_text: image.alt, title: image.alt, slug: fileSlug } });
  mediaIds.set(image.url, media.id);
  return media.id;
}

// 7. Posts and case studies
async function seedEntry(route, entry, extra) {
  if (await findBySlug(route, entry.slug)) {
    console.log(`Skipped ${route}/${entry.slug} (already exists)`);
    return;
  }
  const featured_media = await uploadImage(entry.featuredImage, entry.slug).catch((error) => {
    console.warn(`Warning: featured image skipped for ${entry.slug}: ${error.message}`);
    return undefined;
  });
  await wp(`/${route}`, {
    method: "POST",
    body: {
      title: entry.title,
      slug: entry.slug,
      status: entry.status,
      date: entry.date,
      excerpt: entry.excerpt,
      content: entry.content,
      ...(featured_media ? { featured_media } : {}),
      ...extra,
    },
  });
  console.log(`Created ${route}/${entry.slug} (${entry.status})`);
}

for (const post of content.posts) {
  await seedEntry("posts", post, {
    author: authorIds.get(post.authorId) ?? me.id,
    categories: post.categoryIds.map((id) => categoryIds.get(id)).filter(Boolean),
  });
}

for (const study of content.case_studies) {
  await seedEntry("case-studies", study, {
    author: me.id,
    meta: {
      client_name: study.acf.client_name,
      project_url: study.acf.project_url,
      completion_year: Number(study.acf.completion_year),
    },
  });
}

// 8. Remove WordPress's default "Hello world!" post if it is still there
const hello = await findBySlug("posts", "hello-world");
if (hello) {
  await wp(`/posts/${hello}?force=true`, { method: "DELETE" });
  console.log("Deleted the default Hello world! post");
}

console.log(`\nDone. Verify with: npm run wp:check -- ${api}`);
