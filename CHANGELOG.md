# CHANGELOG

## v5.9.0

_ECOM v27.1_

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.50.2 |
| shopper-availability | 1.4.3 |
| shopper-baskets | 1.12.3 |
| shopper-baskets | 2.14.0 |
| shopper-configurations | 1.4.3 |
| shopper-consents | 1.2.3 |
| shopper-context | 1.1.5 |
| shopper-customers | 1.14.0 |
| shopper-delivery-estimates | 1.2.3 |
| shopper-experience | 1.8.1 |
| shopper-gift-certificates | 1.3.3 |
| shopper-orders | 1.25.0 |
| shopper-payments | 1.7.3 |
| shopper-products | 1.16.0 |
| shopper-promotions | 1.4.3 |
| shopper-search | 1.15.3 |
| shopper-seo | 1.5.1 |
| shopper-stores | 1.4.3 |


### :warning: BREAKING CHANGES :warning:

**This release removes 54 exported types, but it is published as a minor version (5.9.0), not a major.** The ECOM 27.1 specifications no longer define the optional `sfdc_dw_dnt` header parameter, so the `*SfdcDwDntEnum` types generated from it are gone: Shopper Baskets v2 (26), Shopper Experience (9), Shopper Orders (12) and Shopper Products (7). Code that imports one of them, for example `ShopperProductsTypes.GetProductSfdcDwDntEnum`, fails to type-check with TS2694. Requests are not affected at runtime.

We version the SDK to track the Commerce APIs it wraps, so API-driven breaking changes ship in minor releases (see v5.8.0). **If you cannot take this change yet, pin `commerce-sdk-isomorphic` to an exact version (`5.8.0`) instead of a `^5` range.**

**Migration**

Remove the type import and write the value as a plain string (`'0'` or `'1'`). If you still send the header, keep passing it through the call's `headers` option. The SDK's own Do Not Track support (the `dnt` option on the SLAS helpers) is unchanged.

```ts
// 5.8.0
const dnt: ShopperProductsTypes.GetProductSfdcDwDntEnum = '1';
await shopperProducts.getProduct({parameters: {id}, headers: {sfdc_dw_dnt: dnt}});

// 5.9.0
await shopperProducts.getProduct({parameters: {id}, headers: {sfdc_dw_dnt: '1'}});
```

### Features

- Update all Shopper APIs to the versions shipped with ECOM 27.1 (see the table above).
- New endpoints:
  - Shopper SEO: `getPageMetaTags` (`GET /organizations/{organizationId}/page-meta-tags/{scope}`).
  - Shopper Experience: `GET /organizations/{organizationId}/slots/{slotId}`.
  - Shopper Orders: `POST /organizations/{organizationId}/orders/{orderNo}/actions/attempt-transition`.
- Shopper Baskets v2, Shopper Customers and Shopper Orders request bodies accept new optional properties, such as `customerPaymentInstrumentId` and extra payer details (`payerEmail`, `payerPhone`, `paymentCategory`) on payment instruments.
- Shopper Login adds the `sfdc_usid` header to its token endpoints and the `ShopperClientContextToken` security scheme. The header is optional in the specification, but its description says it is required for endpoints secured with that scheme, so callers using that scheme should send it. Shopper Experience adds the optional `sfdc_shopper_context` header.
- The `chatgpt` and `gemini` values are added to the `channelType` response property of Shopper Customers `getCustomerOrders` and `getCustomerBaskets`. Code that switches exhaustively over `channelType` must handle them.

### Other Changes

- The Shopper Login specification is now version 1.50.2, the version shipped with ECOM 27.1. It lists a lower number than 1.51.0 because 1.51.0 was a hand-supplied version of the same specification. The passwordless token request already requires `channel_id` and `login_id` in 1.50.2, so behavior is unchanged.

### Bug Fixes

- Fix the generated model type for a schema that has an inline enum property and also a schema-level `oneOf` of `required` constraints (for example Shopper Orders `OmsChange`). It referenced an enum type that was never declared, which failed the TypeScript build.
- Fix the generated `PathParameters` type for operations whose path parameter is an inline enum. It referenced an enum type that was never declared (for example `ScopeEnum`), which failed the TypeScript build. It now uses the declared type (for example `GetPageMetaTagsScopeEnum`).

## v5.8.0

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.51.0 |
| shopper-availability | 1.4.2 |
| shopper-baskets | 1.12.2 |
| shopper-baskets | 2.13.4 |
| shopper-configurations | 1.4.2 |
| shopper-consents | 1.2.2 |
| shopper-context | 1.1.4 |
| shopper-customers | 1.10.1 |
| shopper-delivery-estimates | 1.2.2 |
| shopper-experience | 1.8.0 |
| shopper-gift-certificates | 1.3.2 |
| shopper-orders | 1.22.4 |
| shopper-payments | 1.7.2 |
| shopper-products | 1.13.0 |
| shopper-promotions | 1.4.2 |
| shopper-search | 1.15.2 |
| shopper-seo | 1.3.1 |
| shopper-stores | 1.4.2 |

### :warning: BREAKING CHANGES :warning:

**This release contains breaking changes to TypeScript signatures and to the SLAS request bodies, but it is published as a minor version (5.8.0), not a major.** Shopper Login (SLAS) now requires `login_id` and `channel_id` on the passwordless token request and `user_id` on the password reset request. Applications that call the affected helper or methods without these values will fail to type-check, and at runtime SLAS will reject the request. If you depend on this package with a caret range (`^5.x`), a routine install will pick up this release. **Pin to an exact version and follow the migration steps below before upgrading.**

**Why this is a minor release (5.8.0) and not a major**

These changes follow a required change in the Shopper Login (SLAS) service. They are not a redesign of the SDK. The SDK's public API is otherwise unchanged. We version the SDK to track the Commerce APIs it wraps, and API-driven breaking changes have shipped in minor releases before (for example, the Shopper Payments balance request changes in v5.7.0). We reserve major versions for changes to how the SDK itself is structured or used.

We recognize that a breaking change in a minor release is unexpected under strict semver. Because of that, we recommend pinning `commerce-sdk-isomorphic` to an exact version rather than a `^` range, and upgrading deliberately using the migration steps below.

- `helpers.getPasswordLessAccessToken` now requires `loginId` and `channelId`. They are sent as `login_id` and `channel_id` on the Shopper Login `POST /organizations/{organizationId}/oauth2/passwordless/token` request. `channelId` is no longer defaulted from `clientConfig.parameters.siteId`; pass it explicitly. `loginId` and `channelId` must be non-empty; the helper throws otherwise.
- The Shopper Login `POST /organizations/{organizationId}/oauth2/passwordless/token` request body type now requires `login_id` and `channel_id`.
- The Shopper Login `POST /organizations/{organizationId}/oauth2/password/action` request body type (`resetPassword`) now requires `user_id`.

#### Migration

`helpers.getPasswordLessAccessToken`: add `loginId` (the same ID the shopper used when requesting the passwordless login, which `helpers.authorizePasswordless` takes as `userid`) and `channelId` (your site ID, which is what was previously used implicitly).

```ts
// Before
await helpers.getPasswordLessAccessToken({
  slasClient,
  credentials: {clientSecret},
  parameters: {pwdlessLoginToken},
});

// After
await helpers.getPasswordLessAccessToken({
  slasClient,
  credentials: {clientSecret},
  parameters: {
    pwdlessLoginToken,
    loginId: userid, // must exactly match the ID used in authorizePasswordless
    channelId: siteId, // previously defaulted from clientConfig.parameters.siteId
  },
});
```

`resetPassword`: include `user_id` in the request body alongside the fields you already send.

```ts
// Before
await slasClient.resetPassword(
  {parameters: {organizationId}, body: {pwd_action_token, channel_id, client_id, new_password}}
);

// After
await slasClient.resetPassword(
  {parameters: {organizationId}, body: {pwd_action_token, channel_id, client_id, new_password, user_id}}
);
```

Direct callers of the generated passwordless token method must add `login_id` and `channel_id` to the body in the same way.

## v5.7.0

_ECOM v26.10_

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.50.0 |
| shopper-availability | 1.4.2 |
| shopper-baskets | 1.12.2 |
| shopper-baskets | 2.13.4 |
| shopper-configurations | 1.4.2 |
| shopper-consents | 1.2.2 |
| shopper-context | 1.1.4 |
| shopper-customers | 1.10.1 |
| shopper-delivery-estimates | 1.2.2 |
| shopper-experience | 1.7.2 |
| shopper-gift-certificates | 1.3.2 |
| shopper-orders | 1.22.4 |
| shopper-payments | 1.7.2 |
| shopper-products | 1.13.0 |
| shopper-promotions | 1.4.2 |
| shopper-search | 1.15.2 |
| shopper-seo | 1.3.1 |
| shopper-stores | 1.4.2 |

### Enhancements

- Add Shopper Delivery Estimates API (`shopperDeliveryEstimates`).

### Breaking Changes

- The Shopper Payments `POST /organizations/{organizationId}/payment-instruments/balance` request now requires `provider` and `providerProperties`.
- The Shopper Payments `POST /organizations/{organizationId}/payment-instruments/balance` request now requires a non-empty `paymentMethodId` and no longer accepts `giftCard`.

## v5.6.0

_ECOM v26.9_

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.50.0 |
| shopper-availability | 1.4.0 |
| shopper-baskets | 1.12.0 |
| shopper-baskets | 2.12.0 |
| shopper-configurations | 1.4.0 |
| shopper-consents | 1.2.0 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.9.0 |
| shopper-experience | 1.7.0 |
| shopper-gift-certificates | 1.3.0 |
| shopper-orders | 1.20.1 |
| shopper-payments | 1.6.0 |
| shopper-products | 1.12.0 |
| shopper-promotions | 1.4.0 |
| shopper-search | 1.14.0 |
| shopper-seo | 1.3.0 |
| shopper-stores | 1.4.0 |

## v5.5.0

_ECOM v26.8_

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.50.0 |
| shopper-availability | 1.3.0 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.11.1 |
| shopper-configurations | 1.3.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.8.0 |
| shopper-experience | 1.6.0 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.17.1 |
| shopper-payments | 1.4.0 |
| shopper-products | 1.11.1 |
| shopper-promotions | 1.3.0 |
| shopper-search | 1.10.0 |
| shopper-seo | 1.2.0 |
| shopper-stores | 1.3.0 |

## v5.4.0

_ECOM v26.7_

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.50.0 |
| shopper-availability | 1.2.0 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.9.0 |
| shopper-configurations | 1.2.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.8.0 |
| shopper-experience | 1.5.2 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.15.0 |
| shopper-payments | 1.4.0 |
| shopper-products | 1.10.1 |
| shopper-promotions | 1.2.0 |
| shopper-search | 1.10.0 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.2.0 |


### Enhancements

- Support named imports via the package `exports` field, e.g. `import { ShopperLogin } from 'commerce-sdk-isomorphic'`, for bundlers and tooling that resolve `exports`. The existing default-import-and-destructure form is unchanged and fully backward compatible. [#286](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/286)

## v5.3.0

_ECOM v26.6_

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.48.0 |
| shopper-availability | 1.1.0 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.5.1 |
| shopper-configurations | 1.2.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.8.0 |
| shopper-experience | 1.4.1 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.12.1 |
| shopper-payments | 1.4.0 |
| shopper-products | 1.5.1 |
| shopper-promotions | 1.2.0 |
| shopper-search | 1.9.0 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.2.0 |


### Enhancements

- Add Shopper Availability API (`shopperAvailability`).

## v5.2.1

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.46.0 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.5.1 |
| shopper-configurations | 1.2.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.7.0 |
| shopper-experience | 1.3.0 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.12.1 |
| shopper-payments | 1.4.0 |
| shopper-products | 1.3.0 |
| shopper-promotions | 1.2.0 |
| shopper-search | 1.8.0 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.2.0 |

### Enhancements

- Add automatic maintenance mode detection via `throwOnMaintenanceHeader` client config option. When enabled, the SDK throws `MaintenanceError` (503) if the server responds with `sfdc_maintenance` header set to `'system'` or `'site'`. This feature is opt-in and fully backward compatible.


## v5.2.0

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.46.0 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.5.1 |
| shopper-configurations | 1.2.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.7.0 |
| shopper-experience | 1.3.0 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.12.1 |
| shopper-payments | 1.4.0 |
| shopper-products | 1.3.0 |
| shopper-promotions | 1.2.0 |
| shopper-search | 1.8.0 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.2.0 |


## v5.1.0

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-login | 1.46.0 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.5.1 |
| shopper-configurations | 1.2.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.6.1 |
| shopper-experience | 1.2.1 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.12.1 |
| shopper-payments | 1.4.0 |
| shopper-products | 1.3.0 |
| shopper-promotions | 1.2.0 |
| shopper-search | 1.8.0 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.2.0 |

### Enchancements

- Allow developers to pass in custom fetch implementation via `clientConfig` [#272](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/272)

## v5.0.0

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-baskets | 1.9.4 |
| shopper-baskets | 2.3.3 |
| shopper-configurations | 1.0.2 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.3.2 |
| shopper-experience | 1.1.2 |
| shopper-gift-certificates | 1.0.29 |
| shopper-login | 1.42.2 |
| shopper-orders | 1.10.0 |
| shopper-payments | 1.2.3 |
| shopper-products | 1.1.3 |
| shopper-promotions | 1.0.39 |
| shopper-search | 1.5.4 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.0.19 |

## v4.2.0

### API Versions

New APIs:
- Shopper Configurations

| API Name | API Version |
|----------|-------------|
| shopper-baskets | 1.9.1 |
| shopper-baskets | 2.1.1 |
| shopper-configurations | 1.0.0 |
| shopper-consents | 1.1.2 |
| shopper-context | 1.1.2 |
| shopper-customers | 1.1.2 |
| shopper-experience | 1.0.9 |
| shopper-gift-certificates | 1.0.27 |
| shopper-login | 1.40.0 |
| shopper-orders | 1.5.1 |
| shopper-products | 1.0.39 |
| shopper-promotions | 1.0.37 |
| shopper-search | 1.5.1 |
| shopper-seo | 1.0.14 |
| shopper-stores | 1.0.18 |

## v4.1.0 (DEPRECATED)

### Enhancements

- Use native node fetch available in node 18+ instead of `node-fetch` polyfill [#214](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/214)
- Support subpath imports for individual APIs and named imports [#219](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/219)

NOTE: This release is deprecated. The features introduced in v4.1.0 were experimental and were removed in v4.2.0

## v4.0.1

### Bug Fixes
- Fix incorrect encoding of multi-segment endpoint paths in `callCustomEndpoint` [#246](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/246)

## v4.0.0

### API Versions

| API Name | API Version |
|----------|-------------|
| shopper-baskets | 1.9.0 |
| shopper-baskets | 2.1.0 |
| shopper-consents | 1.1.0 |
| shopper-context | 1.1.1 |
| shopper-customers | 1.1.1 |
| shopper-experience | 1.0.7 |
| shopper-gift-certificates | 1.0.26 |
| shopper-login | 1.39.41 |
| shopper-orders | 1.5.0 |
| shopper-products | 1.0.37 |
| shopper-promotions | 1.0.36 |
| shopper-search | 1.3.0 |
| shopper-seo | 1.0.13 |
| shopper-stores | 1.0.17 |

### Enchancements

- Enum types have been added for certain operations and types
- Certain operations have had types updated for query parameters
- SLAS helpers have been refactored to accept a single `options` object argument, where the properties are the old arguments
- Path parameter special characters are encoded by default
- Allow custom properties on request bodies to be passed
- Remove API version from client config
  - Use `ShopperBasketsV2` API class to use V2 of Shopper Baskets

**NOTE: The Shopper-Consents API is experimental and will not be available for consumption until October 21st, 2025.
DO NOT use Shopper-Consents API in production, this api might be subject to change.**

## v3.4.0

### API Changes
- **Shopper Search API**: Add `includedCustomVariationProperties` query parameter to the `productSearch` operation and `expand`/`includedCustomProductProperties` query parameters to the `getSearchSuggestions` operation

## v3.3.0
- Allow custom params for 'loginGuestUser', 'authorizeIDP' and custom body for 'loginRegisteredUserB2C' functions [#186](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/186)
- Add helper to encode special SCAPI characters [#189](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/189)
- Normalize URLs to remove the possibility of path traversal from fetch calls [#192](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/192)

## v3.2.0

### Enhancements
- Add to README docs to explain error handling for the SDK [#174](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/174)
- Add SLAS passwordless login helpers [#173](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/173)
- Add SLAS social login helper [#172](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/172)
- Support Node 22 [#178](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/178)
- 
### API Changes
- The `expand` query parameter for `Shopper Products` calls now includes a new argument, `page_meta_tags`
- The `expand` query parameter for `Shopper Search` calls now includes a new argument, `page_meta_tags`
- `X-Geolocation` header was added to `Shopper Context`

## v3.1.1

### Bug fixes
- Fixed a bug that may cause the DNT flag to be omitted [#170](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/170)

## v3.1.0

### Enhancements
- Update SLAS helpers to support DNT parameter [#167](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/167)

## v3.0.0

### :warning: Planned API Changes :warning: 

#### Shopper Context

Starting July 31st 2024, all endpoints in the Shopper context API will require the `siteId` parameter for new customers. This field is marked as optional for backward compatibility and will be changed to mandatory tentatively by January 2025. You can read more about the planned change [here](https://developer.salesforce.com/docs/commerce/commerce-api/references/shopper-context?meta=Summary) in the notes section.

#### Shopper Login (SLAS)

SLAS will soon require new tenants to pass `channel_id` as an argument for retrieving guest access tokens. You can read more about the planned change [here](https://developer.salesforce.com/docs/commerce/commerce-api/guide/slas.html#guest-tokens).

Please be aware that existing tenants are on a temporary allow list and will see no immediate disruption to service.  We do ask that all users seek to adhere to the `channel_id` requirement before the end of August to enhance your security posture before the holiday peak season.

In practice, we recommend:

- For customers using the SLAS helpers with a public client, it is recommended to upgrade to at least `v1.8.0` of the `commerce-sdk-isomorphic`.
- For customers using the SLAS helpers with a private client, it is recommended to upgrade to `v3.0.0` of the `commerce-sdk-isomorphic`.

### Enchancements

- Update SLAS helper function `loginGuestUserPrivate` to require `channel_id` through `clientConfig.parameters.siteId` [#165](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/165)

## v2.1.0

### Enhancements
- Export the parameter keys for each API endpoint [#158](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/158)

### API Changes
*Shopper Baskets*

  | **Endpoint Name** | **Description**                   |
  | ------------- |-----------------------------------|
  | updateItemsInBasket | Updates multiple items in a basket. |


## v2.0.0

#### API Changes

*Shopper Stores*

* API Added

*Shopper Orders*

* New endpoint added

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | guestOrderLookup | Lookup a guest order |

*Shopper Customers*

- Removal of deprecated endpoints:
  - `invalidateCustomerAuth`
  - `authorizeCustomer`
  - `authorizeTrustedSystem`

#### Enchancements

- Add helper function `callCustomEndpoint` to call [Custom APIs](https://developer.salesforce.com/docs/commerce/commerce-api/guide/custom-apis.html) - [#149](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/149)

#### Bug fixes

- Fixed createCodeVerifier adding entropy to be successfully indexed by Google Search Console [#150](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/150)

## v1.13.1

#### Bug fixes

- Fix the missing `offset` and `limit` paramters in Shopper Search

## v1.13.0
- Update APIs for [Shopper Search](https://developer.salesforce.com/docs/commerce/commerce-api/references/about-commerce-api/about.html#282024)

## v1.12.0

#### API Added

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  |getUrlMapping | Gets URL mapping information for a URL that a shopper clicked or typed in. The mapping information is based on URL rules and redirects set up in Business Manager. For more information about prerequisites and sample usage, see [URL Resolution](/docs/commerce/commerce-api/guide/url-resolution.html). You can customize the behavior of this endpoint by using hooks. See the hooks for getUrlMapping in the [Hook List](https://developer.salesforce.com/docs/commerce/commerce-api/guide/hook_list.html). |

## v1.11.0

#### Enhancements

* Add support for Shopper Login (SLAS) prviate client with helper functions [#148](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/140)
  * ⚠️ WARNING ⚠️: Users should be extremely cautious about using the SLAS private client helper functions in the browser as it can expose your client secret 
* Add support for custom query parameters [#139](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/pull/139)

## v1.10.4

#### Bug fixes

- Mark `expand` query parameter for `getProduct` endpoint as optional instead of required

## v1.10.3

#### Bug fixes

- Fix `expand` query parameter for `shopper-products`
- Remove `retrieveCredQualityUserInfo` endpoint from `shopper-login` as this functionality was removed from SLAS

## v1.10.2

#### Documentation
- Descriptions for certain `shopper-login` and `shopper-context` operations have been updated on [generated documentation site](https://salesforcecommercecloud.github.io/commerce-sdk-isomorphic/)

## v1.10.1

#### Bug fixes

- The 'To is not a function' [issue](https://github.com/SalesforceCommerceCloud/commerce-sdk-isomorphic/issues/122) is fixed.

## v1.10.0

#### Enhancements

- Cookies are disabled by default.
- The cross-fetch dependency has been removed. Now commerce-sdk-isomorphic uses native fetch in browser and node-fetch library in node. This has potential impact for client implementations. Passing `fetchOptions: {redirect: 'manual'}` as called on the server-side to prevent following of redirects prior to this upgrade had no effect on the client because `cross-fetch` used `XMLHttpRequest` and was silently ignored. The new approach respects this `redirect: 'manual'` directive, potentially causing redirects on the client (given these optional parameters) to not be followed, which breaks flows including the SLAS `authorizeCustomer` method, which could fail with an `opaqueredirect` error.

#### API Added

*Shopper Baskets*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | updateAsAgentBasket | Marks a basket as an agent basket. |
  | addPriceAdjustmentToBasket | Adds a custom manual price adjustment to the basket. |
  | removePriceAdjustmentFromBasket | Removes a custom manual price adjustment from the basket. |
  | updatePriceAdjustmentInBasket | Updates a custom manual price adjustment on the basket. |
  | updateAsStorefrontBasket | Marks a basket as a storefront basket. |

## v1.9.0

### API Added

* The [Shopper Experience](https://developer.salesforce.com/docs/commerce/commerce-api/references/shopper-experience?meta=Summary) API has been added to the SDK.

## v1.8.0

#### API Changes

*Shopper Login*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | getSessionBridgeAccessToken | Get a shopper JWT access token for a registered customer using session bridge |
  | getTrustedAgentAuthorizationToken | Obtains a new agent on behalf authorization token for a registered customer |
  | getTrustedAgentAccessToken | Get a shopper JWT access token for a registered customer using a trusted agent (Merchant) |

#### Enhancements

* SLAS helpers support the `channel_id` (`siteId`) parameter

## v1.7.1

#### Bug fixes

* Fix SLAS callback error handling
* Fix SLAS logout function

## v1.7.0

* Export API type definitions. They are available as top-level exports, following the pattern `<API Name>Types`.

Example usage:

```typescript
import {ShopperBaskets, ShopperBasketsTypes} from "commerce-sdk-isomorphic"

const basketsClient = new ShopperBaskets(config)
const basket: ShopperBasketsTypes.Basket = await basketsClient.getBasket({ basketId: "some-basket" })
```

## v1.6.0

#### API Changes

*Shopper Login*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | getPasswordResetToken | Request a reset password token |
  | resetPassword | Creates a new password |

#### Enchancements

* More error handling has been added in the SLAS helpers

#### Bug fixes

* SLAS helper `loginRegisteredUserB2C` no longer calls `redirectURI` when running server side

#### Documentation

* `README` updated to explicitly note lack of CORS support for SCAPI

## v1.5.2

### New Features

* If the `throwOnBadResponse` flag is set, the error thrown now includes the full HTTP response object.

### Bug Fixes

* An error about invalid user-agent is no longer printed to console when making requests in a browser.

## v1.5.1

#### Documentation

* Replaced links to the [Commerce Cloud Developer Center](https://developer.commercecloud.com/s/salesforce-developer-center) with links to the new [Salesforce Developer Portal](https://developer.salesforce.com/docs/commerce/commerce-api).

#### Bug Fixes

* SLAS Login Helper no longer requests `redirect_uri` when running server-side

## v1.5.0

#### New Features

* SLAS helper functions have been added.
* New client configuration setting `throwOnBadResponse`. When set to true, responses other than `2xx` and `304` will throw an error.

#### New APIs

* *Shopper Context* has been added to the SDK.

#### API Changes

*Shopper Login*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | authorizePasswordlessCustomer | Logs a customer in using Core with their customer profiles loaded in ECOM. Allows the user to authenticate when their identity provider (Core) is down. |
  | getPasswordLessAccessToken | Evaluate the `pwdless_token` and issue the shopper token (JWT). |

#### Bug Fixes

* Added support for `application/x-www-form-urlencoded` request bodies.
  * SLAS endpoints now work out of the box

## v1.4.0

#### New Features

* TypeScript type definitions are now exported! :tada:
* Any parameter for any method can now be specified in the client configuration.
  * Parameters not used by an endpoint will now be ignored, rather than included.
* A custom user agent is now sent with requests (node.js only)

#### API Changes

*Shopper Baskets*

* New endpoints

| **Endpoint Name** | **Description** |
| ------------- |-------------|
| transferBasket | Transfer the previous shopper's basket to the current shopper by updating the basket's owner. No other values change. You must obtain the shopper authorization token via SLAS, and it must contain both the previous and current shopper IDs. |
| mergeBasket | Merge data from the previous shopper's basket into the current shopper's active basket and delete the previous shopper's basket. This endpoint doesn't merge Personally Identifiable Information (PII). You must obtain the shopper authorization token via SLAS, and it must contain both the previous and current shopper IDs. After the merge, all basket amounts are recalculated and totaled, including lookups for prices, taxes, shipping, and promotions. |
| updatePaymentInstrumentInBasket | Success, the response body contains the basket with the updated payment instrument. |

*Shopper Login*

* New endpoints

| **Endpoint Name** | **Description** |
| ------------- |-------------|
| retrieveCredQualityUserInfo | Retrieve credential quality statistics for a user. |

## v1.3.0

#### New APIs

* *Shopper Discovery Search* has been added to the SDK.

#### API Changes

*Shopper Login*

* New operation: `getTrustedSystemAccessToken`

## v1.2.0

#### API Changes

*Shopper Customers*

* New operations
  * registerExternalProfile
  * getExternalProfile

## v1.1.2

* Fixed issue causing endpoints that accept array values to not properly set `Content-Type` header to `application/json`.

## v1.1.1

* Fixed issue causing `shortCode` to not be properly set

## v1.1.0

#### **API Changes**

*Shopper Baskets API*

* Endpoint Added
  * organizations/{organizationId}/baskets/{basketId}/price-books

*Shopper Login API*

* Endpoint Added
  * organizations/{organizationId}/oauth2/logout
* customer_id and enc_user_id were added to the TokenResponse type
* LoginRequest type was added
* Query param uuid for /organizations/{organizationId}/oauth2/authorize was renamed to usid
