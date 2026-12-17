// Verifies that a WordPress REST API is reachable and exposes what the frontend needs.
// Usage: npm run wp:check -- https://cms.example.com/wp-json/wp/v2
// Without an argument it reads WORDPRESS_API_URL from the environment or .env.local.
import { existsSync, readFileSync } from "node:fs";

function readEnvLocal(name) {
  if (!existsSync(".env.local")) return undefined;
  const line = readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .find((l) => l.trim().startsWith(`${name}=`));
  return line?.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
}

const base = (process.argv[2] || process.env.WORDPRESS_API_URL || readEnvLocal("WORDPRESS_API_URL") || "")
  .replace(/\/+$/, "");

if (!base) {
  console.error("No URL given. Pass one, e.g. npm run wp:check -- https://cms.example.com/wp-json/wp/v2");
  process.exit(1);
}

let failures = 0;

async function check(label, path, validate) {
  const url = `${base}${path}`;
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const detail = validate(data, res.headers);
    console.log(`ok    ${label}${detail ? ` (${detail})` : ""}`);
  } catch (error) {
    failures += 1;
    console.log(`FAIL  ${label}: ${error instanceof Error ? error.message : error}\n      ${url}`);
  }
}

function requireArray(data, min = 1) {
  if (!Array.isArray(data)) throw new Error("response is not an array");
  if (data.length < min) throw new Error(`expected at least ${min} item(s), got ${data.length}`);
}

console.log(`Checking ${base}\n`);

await check("posts", "/posts?per_page=1&_embed=1", (data, headers) => {
  requireArray(data);
  const post = data[0];
  if (!post._embedded?.author) throw new Error("embedded author missing");
  const media = post._embedded["wp:featuredmedia"] ? "featured image embedded" : "no featured image on latest post";
  return `${headers.get("x-wp-total") ?? "?"} total, ${media}`;
});

await check("categories", "/categories?hide_empty=true", (data) => {
  requireArray(data);
  return data.map((c) => c.slug).join(", ");
});

await check("case studies (custom post type)", "/case-studies?per_page=1", (data, headers) => {
  requireArray(data);
  const fields = data[0].acf;
  if (!fields || !("client_name" in fields)) throw new Error("custom fields (acf.client_name) missing");
  return `${headers.get("x-wp-total") ?? "?"} total, client_name="${fields.client_name}"`;
});

await check("search", "/posts?search=next&per_page=1", (data) => {
  if (!Array.isArray(data)) throw new Error("response is not an array");
  return `${data.length} result(s)`;
});

if (failures) {
  console.log(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll checks passed. Use this URL as WORDPRESS_API_URL in Vercel.");
