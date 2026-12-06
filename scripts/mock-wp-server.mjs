import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, "../wordpress/content-export.json");
const PORT = Number(process.env.WP_PORT || 8081);

function loadContent() {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw);
}

function toWpPost(post, content) {
  const author = content.authors.find((a) => a.id === post.authorId) || content.authors[0];
  const categories = content.categories
    .filter((c) => post.categoryIds.includes(c.id))
    .map((c) => ({ ...c, taxonomy: "category", link: `http://localhost:${PORT}/category/${c.slug}` }));

  const featuredMedia = post.featuredImage
    ? {
        id: post.id * 10,
        source_url: post.featuredImage.url,
        alt_text: post.featuredImage.alt,
        media_details: {
          width: post.featuredImage.width,
          height: post.featuredImage.height,
        },
      }
    : null;

  return {
    id: post.id,
    date: post.date,
    modified: post.date,
    slug: post.slug,
    status: post.status,
    type: "post",
    link: `http://localhost:${PORT}/${post.slug}/`,
    title: { rendered: post.title },
    content: { rendered: post.content },
    excerpt: { rendered: `<p>${post.excerpt}</p>` },
    author: author?.id || 1,
    featured_media: featuredMedia ? featuredMedia.id : 0,
    categories: post.categoryIds,
    yoast_head_json: {
      title: `${post.title} | backend-assessment`,
      description: post.excerpt,
      og_title: post.title,
      og_description: post.excerpt,
      og_site_name: "backend-assessment",
      ...(featuredMedia
        ? {
            og_image: [
              {
                url: featuredMedia.source_url,
                width: featuredMedia.media_details.width,
                height: featuredMedia.media_details.height,
              },
            ],
          }
        : {}),
    },
    _embedded: {
      author: author ? [author] : [],
      ...(featuredMedia ? { "wp:featuredmedia": [featuredMedia] } : {}),
      "wp:term": [categories],
    },
  };
}

function toWpCaseStudy(study) {
  const featuredMedia = study.featuredImage
    ? {
        id: study.id * 10,
        source_url: study.featuredImage.url,
        alt_text: study.featuredImage.alt,
        media_details: {
          width: study.featuredImage.width,
          height: study.featuredImage.height,
        },
      }
    : null;

  return {
    id: study.id,
    date: study.date,
    modified: study.date,
    slug: study.slug,
    status: study.status,
    type: "case_study",
    link: `http://localhost:${PORT}/projects/${study.slug}/`,
    title: { rendered: study.title },
    content: { rendered: study.content },
    excerpt: { rendered: `<p>${study.excerpt}</p>` },
    featured_media: featuredMedia ? featuredMedia.id : 0,
    acf: study.acf,
    meta: study.acf,
    yoast_head_json: {
      title: `${study.title} — Case Study | backend-assessment`,
      description: study.excerpt,
      og_title: study.title,
      og_description: study.excerpt,
      og_site_name: "backend-assessment",
    },
    _embedded: {
      ...(featuredMedia ? { "wp:featuredmedia": [featuredMedia] } : {}),
    },
  };
}

function isAuthorized(req) {
  const auth = req.headers.authorization || "";
  return auth.startsWith("Basic ") || auth.startsWith("Bearer ");
}

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Content-Type", "application/json");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const content = loadContent();

  if (url.pathname === "/wp-json/wp/v2/posts") {
    const slug = url.searchParams.get("slug");
    const categoryId = url.searchParams.get("categories");
    const search = (url.searchParams.get("search") || "").toLowerCase();
    const status = url.searchParams.get("status") || "publish";
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const perPage = Math.max(1, Number(url.searchParams.get("per_page") || 10));

    const includeDrafts = status === "any" && isAuthorized(req);

    let posts = content.posts.filter((p) =>
      includeDrafts ? true : p.status === "publish"
    );

    if (slug) {
      posts = posts.filter((p) => p.slug === slug);
    }
    if (categoryId) {
      const catNum = Number(categoryId);
      posts = posts.filter((p) => p.categoryIds.includes(catNum));
    }
    if (search) {
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.excerpt.toLowerCase().includes(search) ||
          p.content.toLowerCase().includes(search)
      );
    }

    const total = posts.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const offset = (page - 1) * perPage;
    const paged = posts.slice(offset, offset + perPage).map((p) => toWpPost(p, content));

    res.setHeader("X-WP-Total", String(total));
    res.setHeader("X-WP-TotalPages", String(totalPages));
    res.writeHead(200);
    res.end(JSON.stringify(paged));
    return;
  }

  if (url.pathname === "/wp-json/wp/v2/categories") {
    const slug = url.searchParams.get("slug");
    let cats = content.categories.map((c) => ({
      ...c,
      taxonomy: "category",
      link: `http://localhost:${PORT}/category/${c.slug}`,
    }));
    if (slug) {
      cats = cats.filter((c) => c.slug === slug);
    }
    res.writeHead(200);
    res.end(JSON.stringify(cats));
    return;
  }

  if (url.pathname === "/wp-json/wp/v2/case-studies") {
    const slug = url.searchParams.get("slug");
    const status = url.searchParams.get("status") || "publish";
    const perPage = Math.max(1, Number(url.searchParams.get("per_page") || 10));
    const includeDrafts = status === "any" && isAuthorized(req);

    let studies = content.case_studies.filter((s) =>
      includeDrafts ? true : s.status === "publish"
    );
    if (slug) {
      studies = studies.filter((s) => s.slug === slug);
    }

    const payload = studies.slice(0, perPage).map(toWpCaseStudy);
    res.setHeader("X-WP-Total", String(studies.length));
    res.setHeader("X-WP-TotalPages", "1");
    res.writeHead(200);
    res.end(JSON.stringify(payload));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ code: "rest_no_route", message: "No route found." }));
});

server.listen(PORT, () => {
  console.log(`WordPress REST API server running at http://localhost:${PORT}/wp-json/wp/v2`);
});
