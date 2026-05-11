<?php
/**
 * Shared helpers for Westminster GraphQL mutations.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function westminster_graphql_user_error( $message ) {
	throw new \GraphQL\Error\UserError( $message );
}

function westminster_graphql_post_id_from_input_id( $id ) {
	$post_id = null;

	if ( function_exists( 'graphql_get_post_id_from_id' ) ) {
		$post_id = graphql_get_post_id_from_id( $id );
	}

	if ( ! $post_id && is_numeric( $id ) ) {
		$post_id = absint( $id );
	}

	return $post_id;
}

function westminster_graphql_require_editable_post( $id, $post_type = '' ) {
	$post_id = westminster_graphql_post_id_from_input_id( $id );
	$post    = $post_id ? get_post( $post_id ) : null;

	if ( ! $post ) {
		westminster_graphql_user_error( __( 'Post not found.', 'westminster' ) );
	}

	if ( $post_type && $post_type !== $post->post_type ) {
		westminster_graphql_user_error( __( 'Unexpected post type.', 'westminster' ) );
	}

	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		westminster_graphql_user_error( __( 'You do not have permission to edit this post.', 'westminster' ) );
	}

	return $post_id;
}

function westminster_graphql_require_acf() {
	if ( ! function_exists( 'update_field' ) ) {
		westminster_graphql_user_error( __( 'ACF is not available.', 'westminster' ) );
	}
}
