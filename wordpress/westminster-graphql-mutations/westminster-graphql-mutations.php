<?php
/**
 * Plugin Name: Westminster GraphQL Mutations
 * Description: Adds custom WPGraphQL mutations used by the Westminster Faust frontend.
 * Version: 0.1.0
 * Author: Westminster Presbyterian Church
 * Plugin URI: https://github.com/YOUR_GITHUB_ORG/westminster-graphql-mutations
 * Update URI: https://github.com/YOUR_GITHUB_ORG/westminster-graphql-mutations
 * Text Domain: westminster
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'WESTMINSTER_GRAPHQL_MUTATIONS_PATH', plugin_dir_path( __FILE__ ) );

require_once WESTMINSTER_GRAPHQL_MUTATIONS_PATH . 'includes/helpers.php';
require_once WESTMINSTER_GRAPHQL_MUTATIONS_PATH . 'includes/updater.php';
require_once WESTMINSTER_GRAPHQL_MUTATIONS_PATH . 'includes/mutations/footer-card-fields.php';

westminster_graphql_mutations_bootstrap_updater( __FILE__ );

add_action(
	'graphql_register_types',
	function () {
		if ( ! function_exists( 'register_graphql_mutation' ) ) {
			return;
		}

		westminster_register_footer_card_fields_mutation();
	}
);
