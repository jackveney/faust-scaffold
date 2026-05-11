<?php
/**
 * GitHub update support.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function westminster_graphql_mutations_bootstrap_updater( $plugin_file ) {
	$update_checker_path = WESTMINSTER_GRAPHQL_MUTATIONS_PATH . 'lib/plugin-update-checker/plugin-update-checker.php';

	if ( ! file_exists( $update_checker_path ) ) {
		return;
	}

	require_once $update_checker_path;

	if ( ! class_exists( '\YahnisElsts\PluginUpdateChecker\v5\PucFactory' ) ) {
		return;
	}

	$github_repo = defined( 'WESTMINSTER_GRAPHQL_MUTATIONS_GITHUB_REPO' )
		? WESTMINSTER_GRAPHQL_MUTATIONS_GITHUB_REPO
		: 'https://github.com/YOUR_GITHUB_ORG/westminster-graphql-mutations/';

	$update_checker = \YahnisElsts\PluginUpdateChecker\v5\PucFactory::buildUpdateChecker(
		$github_repo,
		$plugin_file,
		'westminster-graphql-mutations'
	);

	if ( method_exists( $update_checker, 'setBranch' ) ) {
		$update_checker->setBranch( 'main' );
	}

	if ( method_exists( $update_checker, 'getVcsApi' ) ) {
		$update_checker->getVcsApi()->enableReleaseAssets();
	}

	if ( defined( 'WESTMINSTER_GRAPHQL_MUTATIONS_GITHUB_TOKEN' ) && WESTMINSTER_GRAPHQL_MUTATIONS_GITHUB_TOKEN ) {
		$update_checker->setAuthentication( WESTMINSTER_GRAPHQL_MUTATIONS_GITHUB_TOKEN );
	}
}
