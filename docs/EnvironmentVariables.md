# Environment Variables

The environment variables are used to configure the application. They can be set in the `.env` file or directly in bash when running the application.

`.env` holds the defaults, and `.env.development` overrides them for `pnpm dev`, which enables the demo pages and the manifest route.

Remember that you have to rebuild and restart the app for the changes to take effect since environment variables in Next.js are embedded at build time.

## Demo pages

By default, the homepage only shows the name and version of Thorium Web, and the `/testing` route returns a 404. The demo homepage, with its sample publications, and the `/testing` list of test publications are shown only when this variable is set.

### DEMO_PAGES_ENABLE

Set to true to show the demo pages.

```bash
DEMO_PAGES_ENABLE=true
```

It is read at request time, so it doesn’t require a rebuild.

## Manifest

By default, the `/read/manifest/[base64url-encoded-manifest]` route is disabled for security reasons. Environment variables are therefore provided to enable it, as well as to configure the allowed domains for fetching the publication.

### MANIFEST_ROUTE_FORCE_ENABLE

Set to true to enable the manifest route.

```bash
MANIFEST_ROUTE_FORCE_ENABLE=true
```

### MANIFEST_ALLOWED_DOMAINS

Comma-separated list of allowed domains for manifest URLs in production.

```bash
MANIFEST_ALLOWED_DOMAINS="publication-server.readium.org"
```

You can also use `*` to allow all domains.

## Assets

By default, the assets are fetched from the same domain as the application. An environment variable is therefore provided to configure the base path if needed.

### ASSET_PREFIX

Set the base path for assets (e.g., CDN URL or subdirectory).

```bash
ASSET_PREFIX="https://cdn.example.com"
```