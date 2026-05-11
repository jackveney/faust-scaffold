# Westminster GraphQL Mutations

Custom WPGraphQL mutations used by the Westminster Faust frontend.

## Install

Copy the `westminster-graphql-mutations` folder into:

```text
wp-content/plugins/westminster-graphql-mutations
```

Then activate **Westminster GraphQL Mutations** in WordPress.

## GitHub Updates

This plugin is wired for
[`YahnisElsts/plugin-update-checker`](https://github.com/YahnisElsts/plugin-update-checker).
Plugin Update Checker 5.6 is vendored in `lib/plugin-update-checker`.

Replace `YOUR_GITHUB_ORG` in the plugin header, or override the repo URL with
the constant below.

For a private GitHub repo, add these constants to `wp-config.php`:

```php
define( 'WESTMINSTER_GRAPHQL_MUTATIONS_GITHUB_REPO', 'https://github.com/YOUR_GITHUB_ORG/westminster-graphql-mutations/' );
define( 'WESTMINSTER_GRAPHQL_MUTATIONS_GITHUB_TOKEN', 'github_pat_...' );
```

The token should have read access to the private repo. Do not commit the token
to Git.

For release-based updates:

1. Update the `Version` header in `westminster-graphql-mutations.php`.
2. Update `Stable tag` and the changelog in `readme.txt`.
3. Tag the release, for example `v0.1.1`.
4. Create a GitHub Release from that tag.
5. Attach the plugin ZIP as a release asset.

To update the vendored updater library later, replace
`lib/plugin-update-checker` with the latest release from
`YahnisElsts/plugin-update-checker`.

## Adding Mutations

1. Add a PHP file under `includes/mutations/`.
2. Define one registration function, such as `westminster_register_example_mutation()`.
3. Require the file in `westminster-graphql-mutations.php`.
4. Call that function inside the existing `graphql_register_types` callback.

Keep permission checks inside each mutation. For post-backed mutations, use
`westminster_graphql_require_editable_post()`.
