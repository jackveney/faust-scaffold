<?php
/**
 * Footer card ACF field mutation.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function westminster_register_footer_card_fields_mutation() {
	register_graphql_mutation(
		'updateFooterCardFields',
		[
			'inputFields'         => [
				'id'    => [
					'type'        => [ 'non_null' => 'ID' ],
					'description' => __( 'The global ID or database ID of the footer card.', 'westminster' ),
				],
				'url'   => [
					'type'        => 'String',
					'description' => __( 'The footer card destination URL.', 'westminster' ),
				],
				'order' => [
					'type'        => 'Int',
					'description' => __( 'The display order for the footer card.', 'westminster' ),
				],
			],
			'outputFields'        => [
				'footerCard' => [
					'type'        => 'FooterCard',
					'description' => __( 'The updated footer card.', 'westminster' ),
					'resolve'     => function ( $payload, $args, $context ) {
						return ! empty( $payload['post_id'] )
							? \WPGraphQL\Data\DataSource::resolve_post_object( $payload['post_id'], $context )
							: null;
					},
				],
			],
			'mutateAndGetPayload' => function ( $input ) {
				westminster_graphql_require_acf();

				$post_id = westminster_graphql_require_editable_post( $input['id'], 'footer-card' );

				if ( array_key_exists( 'url', $input ) ) {
					update_field( 'url', esc_url_raw( $input['url'] ), $post_id );
				}

				if ( array_key_exists( 'order', $input ) ) {
					update_field( 'order', is_null( $input['order'] ) ? null : absint( $input['order'] ), $post_id );
				}

				clean_post_cache( $post_id );

				return [
					'post_id' => $post_id,
				];
			},
		]
	);
}
