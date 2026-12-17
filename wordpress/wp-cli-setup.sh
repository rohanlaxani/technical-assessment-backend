#!/bin/sh
set -e

SITE_URL="${WP_SITE_URL:-http://localhost:8081}"
ADMIN_USER="${WP_ADMIN_USER:-admin}"
ADMIN_PASSWORD="${WP_ADMIN_PASSWORD:-admin_password}"
ADMIN_EMAIL="${WP_ADMIN_EMAIL:-admin@example.com}"

echo "Waiting for WordPress files and database..."
attempts=0
until wp core is-installed --allow-root 2>/dev/null; do
  # A fresh MySQL volume can take a minute to initialise; retry until it accepts connections.
  if [ -f /var/www/html/wp-config.php ]; then
    echo "Installing WordPress core..."
    if wp core install \
      --url="$SITE_URL" \
      --title="backend-assessment" \
      --admin_user="$ADMIN_USER" \
      --admin_password="$ADMIN_PASSWORD" \
      --admin_email="$ADMIN_EMAIL" \
      --skip-email \
      --allow-root; then
      break
    fi
  fi
  attempts=$((attempts + 1))
  if [ "$attempts" -ge 60 ]; then
    echo "WordPress or its database did not become ready in time." >&2
    exit 1
  fi
  sleep 3
done

echo "Configuring permalinks for REST API..."
wp rewrite structure '/%postname%/' --allow-root
wp rewrite flush --allow-root

echo "Creating Categories..."
CAT_ENG=$(wp term create category "Engineering" --slug="engineering" --description="Deep dives into architecture, performance, and distributed systems." --porcelain --allow-root 2>/dev/null || wp term list category --slug="engineering" --field=term_id --allow-root)
CAT_DES=$(wp term create category "Design Systems" --slug="design-systems" --description="UI craft, accessibility, and component architecture." --porcelain --allow-root 2>/dev/null || wp term list category --slug="design-systems" --field=term_id --allow-root)
CAT_PRD=$(wp term create category "Product Strategy" --slug="product-strategy" --description="Shipping velocity, headless CMS workflows, and growth." --porcelain --allow-root 2>/dev/null || wp term list category --slug="product-strategy" --field=term_id --allow-root)

# Optional editor account for reviewers, with an application password for REST access.
if [ -n "$WP_REVIEWER_USER" ] && [ -n "$WP_REVIEWER_PASSWORD" ]; then
  if ! wp user get "$WP_REVIEWER_USER" --field=ID --allow-root >/dev/null 2>&1; then
    echo "Creating reviewer editor account '$WP_REVIEWER_USER'..."
    wp user create "$WP_REVIEWER_USER" "${WP_REVIEWER_EMAIL:-reviewer@example.com}" --role=editor --user_pass="$WP_REVIEWER_PASSWORD" --allow-root
    echo "Reviewer application password (shown once, use with Basic auth on the REST API):"
    wp user application-password create "$WP_REVIEWER_USER" "assessment-review" --porcelain --allow-root
  fi
fi

# Seeding is skipped on later container starts so posts are not duplicated.
if [ -n "$(wp post list --post_type=post --name=scaling-nextjs-app-router-headless-wordpress-isr --field=ID --allow-root)" ]; then
  echo "Sample content already exists; skipping seed."
  echo "WordPress Headless CMS setup complete!"
  exit 0
fi

echo "Removing the default WordPress sample content..."
for default_id in $(wp post list --post_type=post,page --name=hello-world --field=ID --allow-root) $(wp post list --post_type=page --name=sample-page --field=ID --allow-root); do
  wp post delete "$default_id" --force --allow-root
done

echo "Creating 6 Sample Posts..."
wp post create --user="$ADMIN_USER" --post_type=post --post_status=publish --post_title="Scaling Next.js App Router with Headless WordPress ISR" --post_name="scaling-nextjs-app-router-headless-wordpress-isr" --post_category="$CAT_ENG" --post_excerpt="Learn how Incremental Static Regeneration and tag-based caching keep global editorial teams fast." --post_content="$(cat /seed/articles/scaling-nextjs-app-router-headless-wordpress-isr.html)" --allow-root
wp post create --user="$ADMIN_USER" --post_type=post --post_status=publish --post_title="Designing Accessible Token-Driven UI Architectures" --post_name="designing-accessible-token-driven-ui-architectures" --post_category="$CAT_DES" --post_excerpt="How semantic color tokens and WCAG contrast ratios unify multi-brand design systems." --post_content="$(cat /seed/articles/designing-accessible-token-driven-ui-architectures.html)" --allow-root
wp post create --user="$ADMIN_USER" --post_type=post --post_status=publish --post_title="Zero-Trust Content Sanitization in Headless Frontends" --post_name="zero-trust-content-sanitization-headless-frontends" --post_category="$CAT_ENG" --post_excerpt="Protecting React applications from XSS when rendering rich CMS HTML payloads." --post_content="$(cat /seed/articles/zero-trust-content-sanitization-headless-frontends.html)" --allow-root
wp post create --user="$ADMIN_USER" --post_type=post --post_status=publish --post_title="Editorial Workflows: Draft Previews Without Compromising Cache" --post_name="editorial-workflows-draft-previews" --post_category="$CAT_PRD" --post_excerpt="Empowering content teams to preview unpublished WordPress drafts securely using Next.js Draft Mode." --post_content="$(cat /seed/articles/editorial-workflows-draft-previews.html)" --allow-root
wp post create --user="$ADMIN_USER" --post_type=post --post_status=publish --post_title="Optimizing Core Web Vitals for Media-Heavy Blogs" --post_name="optimizing-core-web-vitals-media-heavy-blogs" --post_category="$CAT_DES,$CAT_ENG" --post_excerpt="Using next/image remotePatterns, responsive sizes, and blur placeholders to eliminate CLS." --post_content="$(cat /seed/articles/optimizing-core-web-vitals-media-heavy-blogs.html)" --allow-root
wp post create --user="$ADMIN_USER" --post_type=post --post_status=publish --post_title="REST API vs WPGraphQL: Choosing the Right Headless Contract" --post_name="rest-api-vs-wpgraphql-headless-contract" --post_category="$CAT_PRD,$CAT_ENG" --post_excerpt="An architectural comparison of native WordPress REST endpoints with _fields/_embed versus WPGraphQL." --post_content="$(cat /seed/articles/rest-api-vs-wpgraphql-headless-contract.html)" --allow-root

echo "Creating 3 Sample Case Studies..."
CS1=$(wp post create --user="$ADMIN_USER" --post_type=case_study --post_status=publish --post_title="FinPulse Global Banking Portal" --post_name="finpulse-global-banking-portal" --post_excerpt="Re-architecting a multi-region fintech marketing and insights hub on Next.js and Headless WordPress." --post_content="<p>FinPulse needed sub-100ms TTFB across 14 regions while keeping their 40-person editorial team in WordPress.</p><h2>Key Outcomes</h2><p>Reduced page load times by 68% and cut publishing-to-live latency to under 2 seconds via on-demand ISR webhooks.</p>" --porcelain --allow-root)
wp post meta update "$CS1" client_name "FinPulse Financial" --allow-root
wp post meta update "$CS1" project_url "https://finpulse.example.com" --allow-root
wp post meta update "$CS1" completion_year 2026 --allow-root

CS2=$(wp post create --user="$ADMIN_USER" --post_type=case_study --post_status=publish --post_title="Aether Cloud Developer Hub" --post_name="aether-cloud-developer-hub" --post_excerpt="Unified documentation, release notes, and engineering blog powered by custom WordPress post types." --post_content="<p>Aether Cloud consolidated three legacy blogs into a single composable Next.js frontend backed by structured WordPress REST endpoints.</p>" --porcelain --allow-root)
wp post meta update "$CS2" client_name "Aether Cloud Inc." --allow-root
wp post meta update "$CS2" project_url "https://aethercloud.example.com" --allow-root
wp post meta update "$CS2" completion_year 2025 --allow-root

CS3=$(wp post create --user="$ADMIN_USER" --post_type=case_study --post_status=publish --post_title="Verdant Energy Sustainability Report" --post_name="verdant-energy-sustainability-report" --post_excerpt="Interactive annual impact report and newsroom with real-time draft previews and SEO automation." --post_content="<p>Built with strict TypeScript contracts, HTML sanitization, and automated Yoast SEO metadata mapping.</p>" --porcelain --allow-root)
wp post meta update "$CS3" client_name "Verdant Energy Group" --allow-root
wp post meta update "$CS3" project_url "https://verdantenergy.example.com" --allow-root
wp post meta update "$CS3" completion_year 2025 --allow-root

# Import the same sample imagery used by the JSON demo into real WordPress.
# WP-CLI associates each attachment with its post and sets featured_media.
seed_featured_image() {
  post_type="$1"
  slug="$2"
  image_url="$3"
  image_title="$4"
  image_filename="$5"
  post_id=$(wp post list --post_type="$post_type" --name="$slug" --field=ID --allow-root)
  if [ -n "$post_id" ]; then
    image_path="/tmp/$image_filename"
    curl -fsSL "$image_url" -o "$image_path"
    wp media import "$image_path" --post_id="$post_id" --title="$image_title" --alt="$image_title" --featured_image --porcelain --allow-root
  fi
}

echo "Importing featured images into WordPress media library..."
seed_featured_image post scaling-nextjs-app-router-headless-wordpress-isr 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80' 'Developer workstation' 'developer-workstation.jpg'
seed_featured_image post designing-accessible-token-driven-ui-architectures 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=1200&q=80' 'Design system workspace' 'design-system-workspace.jpg'
seed_featured_image post zero-trust-content-sanitization-headless-frontends 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80' 'Security technology' 'security-technology.jpg'
seed_featured_image post editorial-workflows-draft-previews 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=80' 'Editorial desk' 'editorial-desk.jpg'
seed_featured_image post optimizing-core-web-vitals-media-heavy-blogs 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80' 'Performance analytics' 'performance-analytics.jpg'
seed_featured_image post rest-api-vs-wpgraphql-headless-contract 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80' 'Computer circuitry' 'computer-circuitry.jpg'
seed_featured_image case_study finpulse-global-banking-portal 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80' 'Financial dashboard' 'financial-dashboard.jpg'
seed_featured_image case_study aether-cloud-developer-hub 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=80' 'Cloud technology' 'cloud-technology.jpg'
seed_featured_image case_study verdant-energy-sustainability-report 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1200&q=80' 'Renewable energy' 'renewable-energy.jpg'

echo "WordPress Headless CMS setup complete!"
