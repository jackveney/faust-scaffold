# AGENTS.md

This repo is a Faust.js / Next.js frontend for Westminster Presbyterian Church. It is backed by a local WordPress install exposed through WPGraphQL and Faust authentication.

## Working Rules

- Do not stop, restart, or kill the user's dev server unless they explicitly ask. The user often runs `npx faust dev` themselves.
- The app usually runs at `http://localhost:3000/`; if port 3000 is busy, Faust may choose another port.
- Use `npx faust dev` for local dev if a server must be started.
- Prefer `rg` for code search.
- Use `apply_patch` for manual edits.
- Do not commit or push unless the user asks.
- The working tree may contain uncommitted user/Codex work. Do not revert unrelated changes.
- PHP is not currently available on PATH in this environment, so PHP plugin files could not be linted locally with `php -l`.

## Project Overview

This started as `@faustwp/faust-scaffold` and has been customized into a church site. The frontend is Next.js 15, React 19, Faust.js 3.4, Apollo Client, and WPGraphQL.

Important files and directories:

- `components/header.js` and `styles/header.module.css`: dynamic header and sticky menu.
- `components/footer.js` and `styles/footer.module.css`: dynamic footer cards and footer text.
- `pages/admin/footer.js` and `styles/admin-footer.module.css`: authenticated footer editor.
- `pages/recent-services.js` and `lib/youtube-services.js`: recent services page using YouTube data.
- `pages/api/youtube-services.js`: API route for YouTube service pagination/loading.
- `pages/where-we-worship.js` and `styles/where-we-worship.module.css`: custom static page matching WordPress design.
- `pages/150th-anniversary.js` and `styles/anniversary.module.css`: custom anniversary page.
- `wp-templates/`: Faust template mapping for WordPress-routed pages.
- `wordpress/westminster-graphql-mutations/`: custom WordPress plugin for WPGraphQL mutations.

## Environment

Expected env vars include:

```text
NEXT_PUBLIC_WORDPRESS_URL=https://westminster-headless.local/
FAUST_SECRET_KEY=...
YOUTUBE_API_KEY=...
YOUTUBE_CHANNEL_ID=...
YOUTUBE_UPLOADS_PLAYLIST_ID=...
```

Check `.env.local.sample` before adding new variables.

Local WordPress URLs seen in this project:

- Frontend WordPress reference site: `https://westminster-presbyterian-church.local/`
- Headless WPGraphQL endpoint: `https://westminster-headless.local/index.php?graphql`
- Faust frontend: `http://localhost:3000/`

The local WordPress TLS cert is self-signed. Existing shell commands often use `curl.exe -k` or disable TLS verification in dev.

## Header

The header is built to mimic the Elementor header from WordPress:

- Large logo band first.
- Separate sticky nav band underneath.
- Poppins font should be used.
- Menu items should come from WordPress, not be hard-coded.
- Dropdown arrows and submenu behavior matter.
- Avoid introducing a sticky white bar while scrolling; the nav band itself should stick.

## Footer

The footer is dynamic:

- Footer cards come from the `footerCards` GraphQL connection.
- Footer text blocks come from the `allFooter` GraphQL connection.
- Card layout should visually center whether there is 1 card or many.
- With 6 footer cards, expected layout is two centered rows, with up to 4 cards on the first row.
- Card order currently comes from the ACF field `footerCards.order`.
- Card link URL currently comes from the ACF field `footerCards.url`.
- Card note text comes from the post `content` field.
- Bottom/footer text blocks are sorted by title naming convention, with "left" before "right".

The footer editor at `/admin/footer/` uses Faust auth and Apollo auth client:

- `useAuth`, `useLogout`, and `getApolloAuthClient` from `@faustwp/core`.
- Native WPGraphQL mutations update footer post title/content.
- A custom mutation updates footer card ACF fields.

## ACF and GraphQL Mutations

ACF fields are readable in the schema, but they were not exposed in native mutation inputs. Evidence from introspection:

- `FooterCards` exposes `order` and `url` for reads.
- `UpdateFooterCardInput` exposes normal WP fields such as `title`, `content`, `menuOrder`, `status`, etc.
- `UpdateFooterCardInput` does not expose `footerCards`, `url`, `order`, or `acf`.

Because of that, frontend editing of ACF fields requires custom WordPress-side mutations.

## Custom WordPress Plugin

The custom plugin lives in:

```text
wordpress/westminster-graphql-mutations
```

Install it into WordPress as:

```text
wp-content/plugins/westminster-graphql-mutations
```

Then activate **Westminster GraphQL Mutations** in WP Admin.

Main files:

- `westminster-graphql-mutations.php`: plugin header, bootstrap, includes, GraphQL registration hook.
- `includes/helpers.php`: shared helpers for resolving post IDs, checking edit permissions, and requiring ACF.
- `includes/updater.php`: GitHub update checker bootstrap.
- `includes/mutations/footer-card-fields.php`: registers `updateFooterCardFields`.
- `lib/plugin-update-checker/`: vendored YahnisElsts Plugin Update Checker 5.6.
- `readme.txt`: WordPress plugin readme metadata.
- `README.md`: install/update instructions.

Current custom mutation:

```graphql
mutation UpdateFooterCardFields($input: UpdateFooterCardFieldsInput!) {
  updateFooterCardFields(input: $input) {
    footerCard {
      id
      footerCards {
        order
        url
      }
    }
  }
}
```

Input fields:

```graphql
id: ID!
url: String
order: Int
```

The mutation:

- Requires ACF's `update_field()`.
- Resolves global GraphQL ID or numeric database ID.
- Requires the target post type to be `footer-card`.
- Requires `current_user_can( 'edit_post', $post_id )`.
- Updates ACF fields named `url` and `order`.
- Returns the updated `FooterCard`.

## Adding More Custom Mutations

Use this plugin pattern:

1. Add a file in `wordpress/westminster-graphql-mutations/includes/mutations/`.
2. Define a registration function, for example:

```php
function westminster_register_example_fields_mutation() {
	register_graphql_mutation( 'updateExampleFields', [
		'inputFields' => [],
		'outputFields' => [],
		'mutateAndGetPayload' => function ( $input ) {
			// Sanitize, permission-check, update, return payload.
		},
	] );
}
```

3. Require the file in `westminster-graphql-mutations.php`.
4. Call the function inside the existing `graphql_register_types` callback.
5. Keep each mutation scoped and permission-checked.
6. Prefer shared helpers from `includes/helpers.php`.

Do not put tokens or secrets in plugin source.

## Plugin Update Checker

The plugin uses YahnisElsts Plugin Update Checker 5.6, vendored at:

```text
wordpress/westminster-graphql-mutations/lib/plugin-update-checker
```

Updater bootstrap:

```text
wordpress/westminster-graphql-mutations/includes/updater.php
```

It uses:

- `YahnisElsts\PluginUpdateChecker\v5\PucFactory::buildUpdateChecker()`
- `setBranch( 'main' )`
- `getVcsApi()->enableReleaseAssets()`
- `setAuthentication()` when a GitHub token constant is present

For a private GitHub repo, configure WordPress `wp-config.php`:

```php
define( 'WESTMINSTER_GRAPHQL_MUTATIONS_GITHUB_REPO', 'https://github.com/YOUR_GITHUB_ORG/westminster-graphql-mutations/' );
define( 'WESTMINSTER_GRAPHQL_MUTATIONS_GITHUB_TOKEN', 'github_pat_...' );
```

The token needs read access to the private repo. Never commit the token.

Release workflow:

1. Update the plugin `Version` header in `westminster-graphql-mutations.php`.
2. Update `Stable tag` and changelog in `readme.txt`.
3. Commit the plugin.
4. Tag the repo, for example `v0.1.1`.
5. Create a GitHub Release from the tag.
6. Attach a ZIP asset whose root folder is `westminster-graphql-mutations/`.
7. WordPress should show the update through Plugin Update Checker.

Replace `YOUR_GITHUB_ORG` in the plugin header or set the repo URL via the constant above.

## Recent Services Page

`/recent-services/` pulls YouTube videos.

Expected behavior:

- Featured/top video starts as the most recent.
- User can select a video from the grid and it replaces the top video.
- Selected older videos should remain visible in the grid.
- The most recent video should only appear in the lower grid when it is not the currently selected featured video.
- "Show more" starts after the featured video plus the initial grid count and continues loading from YouTube rather than just revealing preloaded items.
- Thumbnails should use the highest quality available.

## Formatting and Checks

Use:

```text
.\node_modules\.bin\prettier.cmd --check <files>
.\node_modules\.bin\prettier.cmd --write <files>
```

Package scripts:

```text
npm run dev
npm run build
npm run generate
npm run start
npm run format
npm run test:format
```

For this project, the user prefers `npx faust dev` when running the dev server.

## Known Local Quirks

- `git status` may warn: `unable to access 'C:\Users\jackv/.config/git/ignore': Permission denied`. This warning has been persistent and is not necessarily related to the current task.
- `.next` can get into a bad state if the dev server is interrupted. Do not delete or reset it without user approval.
- The browser may request `/.well-known/appspecific/com.chrome.devtools.json`; 404s for that path are harmless.
- GraphQL introspection is enabled on the WordPress side.
- The custom plugin must be installed in WordPress before the frontend mutation `updateFooterCardFields` can succeed.
