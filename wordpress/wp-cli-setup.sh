#!/bin/sh
set -e

echo "Waiting for WordPress files..."
until wp core is-installed --allow-root 2>/dev/null; do
  if [ -f /var/www/html/wp-config.php ]; then
    echo "Installing WordPress core..."
    wp core install \
      --url="http://localhost:8081" \
      --title="NovaStack Headless CMS" \
      --admin_user="admin" \
      --admin_password="admin_password" \
      --admin_email="admin@novastack.dev" \
      --skip-email \
      --allow-root
    break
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

echo "Creating 6 Sample Posts..."
wp post create --post_type=post --post_status=publish --post_title="Scaling Next.js App Router with Headless WordPress ISR" --post_name="scaling-nextjs-app-router-headless-wordpress-isr" --post_category="$CAT_ENG" --post_excerpt="Learn how Incremental Static Regeneration and tag-based caching keep global editorial teams fast." --post_content="<p>Modern editorial teams love WordPress, while frontend engineers love the React Server Components model in Next.js App Router.</p><h2>Why Tag-Based Revalidation Matters</h2><p>Instead of rebuilding an entire site on every typo fix, <code>revalidateTag()</code> invalidates only the affected pages in milliseconds.</p>" --allow-root
wp post create --post_type=post --post_status=publish --post_title="Designing Accessible Token-Driven UI Architectures" --post_name="designing-accessible-token-driven-ui-architectures" --post_category="$CAT_DES" --post_excerpt="How semantic color tokens and WCAG contrast ratios unify multi-brand design systems." --post_content="<p>A resilient design system starts with semantic tokens rather than raw hex values.</p><ul><li>Surface hierarchy with clear contrast</li><li>Keyboard-first focus rings</li><li>Zero layout shift media containers</li></ul>" --allow-root
wp post create --post_type=post --post_status=publish --post_title="Zero-Trust Content Sanitization in Headless Frontends" --post_name="zero-trust-content-sanitization-headless-frontends" --post_category="$CAT_ENG" --post_excerpt="Protecting React applications from XSS when rendering rich CMS HTML payloads." --post_content="<p>Even trusted CMS editors can inadvertently paste unsafe markup. Using <code>isomorphic-dompurify</code> on both server and client ensures every HTML payload is sanitized before rendering.</p>" --allow-root
wp post create --post_type=post --post_status=publish --post_title="Editorial Workflows: Draft Previews Without Compromising Cache" --post_name="editorial-workflows-draft-previews" --post_category="$CAT_PRD" --post_excerpt="Empowering content teams to preview unpublished WordPress drafts securely using Next.js Draft Mode." --post_content="<p>With Next.js <code>draftMode()</code> and WordPress Application Passwords, editors can inspect unpublished changes in real time while public visitors continue hitting the edge cache.</p>" --allow-root
wp post create --post_type=post --post_status=publish --post_title="Optimizing Core Web Vitals for Media-Heavy Blogs" --post_name="optimizing-core-web-vitals-media-heavy-blogs" --post_category="$CAT_DES,$CAT_ENG" --post_excerpt="Using next/image remotePatterns, responsive sizes, and blur placeholders to eliminate CLS." --post_content="<p>Images are often the largest contributor to LCP. Configuring <code>images.remotePatterns</code> in Next.js unlocks automatic AVIF/WebP negotiation.</p>" --allow-root
wp post create --post_type=post --post_status=publish --post_title="REST API vs WPGraphQL: Choosing the Right Headless Contract" --post_name="rest-api-vs-wpgraphql-headless-contract" --post_category="$CAT_PRD,$CAT_ENG" --post_excerpt="An architectural comparison of native WordPress REST endpoints with _fields/_embed versus WPGraphQL." --post_content="<p>Native REST with <code>_fields</code> and <code>_embed</code> requires zero extra plugins and integrates naturally with HTTP caching layers.</p>" --allow-root

echo "Creating 3 Sample Case Studies..."
CS1=$(wp post create --post_type=case_study --post_status=publish --post_title="FinPulse Global Banking Portal" --post_name="finpulse-global-banking-portal" --post_excerpt="Re-architecting a multi-region fintech marketing and insights hub on Next.js and Headless WordPress." --post_content="<p>FinPulse needed sub-100ms TTFB across 14 regions while keeping their 40-person editorial team in WordPress.</p><h2>Key Outcomes</h2><p>Reduced page load times by 68% and cut publishing-to-live latency to under 2 seconds via on-demand ISR webhooks.</p>" --porcelain --allow-root)
wp post meta update "$CS1" client_name "FinPulse Financial" --allow-root
wp post meta update "$CS1" project_url "https://finpulse.example.com" --allow-root
wp post meta update "$CS1" completion_year 2026 --allow-root

CS2=$(wp post create --post_type=case_study --post_status=publish --post_title="Aether Cloud Developer Hub" --post_name="aether-cloud-developer-hub" --post_excerpt="Unified documentation, release notes, and engineering blog powered by custom WordPress post types." --post_content="<p>Aether Cloud consolidated three legacy blogs into a single composable Next.js frontend backed by structured WordPress REST endpoints.</p>" --porcelain --allow-root)
wp post meta update "$CS2" client_name "Aether Cloud Inc." --allow-root
wp post meta update "$CS2" project_url "https://aethercloud.example.com" --allow-root
wp post meta update "$CS2" completion_year 2025 --allow-root

CS3=$(wp post create --post_type=case_study --post_status=publish --post_title="Verdant Energy Sustainability Report" --post_name="verdant-energy-sustainability-report" --post_excerpt="Interactive annual impact report and newsroom with real-time draft previews and SEO automation." --post_content="<p>Built with strict TypeScript contracts, DOMPurify sanitization, and automated Yoast SEO metadata mapping.</p>" --porcelain --allow-root)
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
  post_id=$(wp post list --post_type="$post_type" --name="$slug" --field=ID --allow-root)
  if [ -n "$post_id" ]; then
    wp media import "$image_url" --post_id="$post_id" --title="$image_title" --alt="$image_title" --featured_image --porcelain --allow-root
  fi
}

echo "Importing featured images into WordPress media library..."
seed_featured_image post scaling-nextjs-app-router-headless-wordpress-isr 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80' 'Developer workstation'
seed_featured_image post designing-accessible-token-driven-ui-architectures 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=1200&q=80' 'Design system workspace'
seed_featured_image post zero-trust-content-sanitization-headless-frontends 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80' 'Security technology'
seed_featured_image post editorial-workflows-draft-previews 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=80' 'Editorial desk'
seed_featured_image post optimizing-core-web-vitals-media-heavy-blogs 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80' 'Performance analytics'
seed_featured_image post rest-api-vs-wpgraphql-headless-contract 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80' 'Computer circuitry'
seed_featured_image case_study finpulse-global-banking-portal 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80' 'Financial dashboard'
seed_featured_image case_study aether-cloud-developer-hub 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=80' 'Cloud technology'
seed_featured_image case_study verdant-energy-sustainability-report 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1200&q=80' 'Renewable energy'

echo "WordPress Headless CMS setup complete!"
