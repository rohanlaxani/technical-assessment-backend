<?php
/**
 * Plugin Name: Headless CMS Setup (Next.js Integration)
 * Description: Registers Case Studies CPT, custom meta fields (client_name, project_url, completion_year), CORS headers, and Next.js on-demand revalidation webhooks.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

/**
 * 1. Register Custom Post Type: Case Studies (exposed at /wp-json/wp/v2/case-studies)
 */
add_action('init', function () {
    register_post_type('case_study', [
        'labels' => [
            'name'          => __('Case Studies', 'headless-cms'),
            'singular_name' => __('Case Study', 'headless-cms'),
            'add_new_item'  => __('Add New Case Study', 'headless-cms'),
            'edit_item'     => __('Edit Case Study', 'headless-cms'),
        ],
        'public'       => true,
        'has_archive'  => true,
        'show_in_rest' => true,
        'rest_base'    => 'case-studies',
        'menu_icon'    => 'dashicons-portfolio',
        'supports'     => ['title', 'editor', 'excerpt', 'thumbnail', 'author', 'custom-fields', 'revisions'],
        'rewrite'      => ['slug' => 'projects'],
    ]);

    /**
     * 2. Register Native Meta Fields for Case Studies (also compatible with ACF)
     */
    $meta_fields = [
        'client_name' => [
            'type'              => 'string',
            'description'       => 'Client organization name',
            'single'            => true,
            'show_in_rest'      => true,
            'sanitize_callback' => 'sanitize_text_field',
        ],
        'project_url' => [
            'type'              => 'string',
            'description'       => 'Live project URL',
            'single'            => true,
            'show_in_rest'      => [
                'schema' => [
                    'type'   => 'string',
                    'format' => 'uri',
                ],
            ],
            'sanitize_callback' => 'esc_url_raw',
        ],
        'completion_year' => [
            'type'              => 'integer',
            'description'       => 'Year the project was completed',
            'single'            => true,
            'show_in_rest'      => true,
            'sanitize_callback' => 'absint',
        ],
    ];

    foreach ($meta_fields as $key => $args) {
        register_post_meta('case_study', $key, $args);
    }
});

/**
 * 3. Expose normalized `acf` / custom_fields object in REST API for Case Studies
 *    so Next.js receives a consistent shape whether ACF Pro/Free or native meta is used.
 */
add_action('rest_api_init', function () {
    register_rest_field('case_study', 'acf', [
        'get_callback' => function ($post_arr) {
            $post_id = $post_arr['id'];
            if (function_exists('get_fields')) {
                $fields = get_fields($post_id);
                if (is_array($fields) && !empty($fields)) {
                    return $fields;
                }
            }
            return [
                'client_name'     => get_post_meta($post_id, 'client_name', true) ?: '',
                'project_url'     => get_post_meta($post_id, 'project_url', true) ?: '',
                'completion_year' => (int) get_post_meta($post_id, 'completion_year', true) ?: null,
            ];
        },
        'schema' => [
            'description' => 'Case Study custom fields',
            'type'        => 'object',
        ],
    ]);
});

/** Count one view per viewer and post in a 30-minute window. */
add_action('rest_api_init', function () {
    register_rest_route('headless/v1', '/views/(?P<id>\d+)', [
        'methods' => 'POST',
        'permission_callback' => function ($request) {
            $secret = defined('HEADLESS_REVALIDATE_SECRET')
                ? HEADLESS_REVALIDATE_SECRET
                : getenv('HEADLESS_REVALIDATE_SECRET');
            $provided = (string) $request->get_header('x-revalidation-secret');
            return is_string($secret) && $secret !== '' && hash_equals($secret, $provided);
        },
        'callback' => function ($request) {
            $post_id = absint($request['id']);
            if (get_post_type($post_id) !== 'post' || get_post_status($post_id) !== 'publish') {
                return new WP_Error('post_not_found', 'Published post not found.', ['status' => 404]);
            }
            $viewer = (string) $request->get_header('x-viewer-id');
            if (!preg_match('/^[a-f0-9]{64}$/', $viewer)) {
                return new WP_Error('invalid_viewer', 'Invalid viewer token.', ['status' => 400]);
            }
            $key = 'headless_view_' . hash('sha256', $post_id . ':' . $viewer);
            $count = (int) get_post_meta($post_id, '_headless_view_count', true);
            if (get_transient($key) === false) {
                $count++;
                update_post_meta($post_id, '_headless_view_count', $count);
                set_transient($key, 1, 30 * MINUTE_IN_SECONDS);
            }
            return rest_ensure_response(['count' => $count]);
        },
    ]);
});

/**
 * 4. Configure CORS Headers for Headless Next.js Frontend
 */
add_action('rest_api_init', function () {
    remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
    add_filter('rest_pre_serve_request', function ($value) {
        $allowed_origin = defined('HEADLESS_FRONTEND_URL') ? HEADLESS_FRONTEND_URL : '*';
        header('Access-Control-Allow-Origin: ' . esc_url_raw($allowed_origin));
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Authorization, Content-Type, X-WP-Nonce');
        return $value;
    });
}, 15);

/**
 * 5. Trigger Next.js On-Demand Revalidation Webhook when Posts or Case Studies change
 */
add_action('save_post', function ($post_id, $post, $update) {
    if (wp_is_post_revision($post_id) || wp_is_post_autosave($post_id)) {
        return;
    }
    if (!in_array($post->post_type, ['post', 'case_study'], true)) {
        return;
    }
    if ($post->post_status !== 'publish') {
        return;
    }

    $webhook_url = defined('HEADLESS_REVALIDATE_URL')
        ? HEADLESS_REVALIDATE_URL
        : getenv('HEADLESS_REVALIDATE_URL');
    $secret = defined('HEADLESS_REVALIDATE_SECRET')
        ? HEADLESS_REVALIDATE_SECRET
        : getenv('HEADLESS_REVALIDATE_SECRET');

    if (empty($webhook_url) || empty($secret)) {
        return;
    }

    wp_remote_post($webhook_url, [
        'timeout'  => 5,
        'blocking' => false,
        'headers'  => [
            'Content-Type'          => 'application/json',
            'x-revalidation-secret' => $secret,
        ],
        'body' => wp_json_encode([
            'postType' => $post->post_type,
            'slug'     => $post->post_name,
            'action'   => $update ? 'update' : 'create',
        ]),
    ]);
}, 10, 3);

// A post leaving the public site must invalidate its archive and detail page too.
add_action('transition_post_status', function ($new_status, $old_status, $post) {
    if ($old_status !== 'publish' || $new_status === 'publish') {
        return;
    }
    if (!in_array($post->post_type, ['post', 'case_study'], true)) {
        return;
    }
    $webhook_url = defined('HEADLESS_REVALIDATE_URL') ? HEADLESS_REVALIDATE_URL : getenv('HEADLESS_REVALIDATE_URL');
    $secret = defined('HEADLESS_REVALIDATE_SECRET') ? HEADLESS_REVALIDATE_SECRET : getenv('HEADLESS_REVALIDATE_SECRET');
    if (empty($webhook_url) || empty($secret)) {
        return;
    }
    wp_remote_post($webhook_url, [
        'timeout' => 5,
        'blocking' => false,
        'headers' => [
            'Content-Type' => 'application/json',
            'x-revalidation-secret' => $secret,
        ],
        'body' => wp_json_encode([
            'postType' => $post->post_type,
            'slug' => $post->post_name,
            'action' => 'unpublish',
        ]),
    ]);
}, 10, 3);
