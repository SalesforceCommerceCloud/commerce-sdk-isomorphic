# Contributing to commerce-sdk-isomorphic

We welcome contributions to commerce-sdk-isomorphic! To ensure that your contributions are addressed in a timely manner, keep the following guidelines in mind.

> **Contributor License Agreement (CLA)**:
>
> All external contributors must sign the [Contributor License Agreement](https://cla.salesforce.com/sign-cla) (CLA). A prompt to sign the agreement appears whenever a pull request is submitted.

## Building

> Recommended: use Yarn 1.x (1.22.22). Newer Yarn versions are not fully supported
> Requirement: Java/JDK must be installed and on your PATH (OpenAPI generation depends on it).

To create the SDK package:

```
# Install dependencies needed to run generation
$ yarn install

# Parse API files, render templates to src/lib folder and copy static files to src/lib
$ yarn run renderTemplates

# Launch sample application
$ yarn start

# Transpile and minify
$ yarn build:lib

# Run tests
$ yarn test
```

## Publishing to npm

Both publishing workflows (`publish.yml` for releases, `publish-preview.yml` for the nightly preview) authenticate with npm Trusted Publishing (OIDC). No npm token is stored in the repository, so there is nothing to rotate.

A package maintainer registers each workflow once in the npm settings for `commerce-sdk-isomorphic`, as a GitHub Actions trusted publisher. Add one entry per workflow, using these case-sensitive values:

| Setting | Value |
| --- | --- |
| Organization | `SalesforceCommerceCloud` |
| Repository | `commerce-sdk-isomorphic` |
| Workflow filename | `publish.yml`, then `publish-preview.yml` as a second entry |
| Environment | Leave unset; the jobs use no GitHub environment |
| Allowed actions | Check **Allow `npm publish`**; leave `npm dist-tag` unchecked |

- npm creates each publisher with staged publishing only, and both workflows run `npm publish` directly. Without **Allow `npm publish`**, publishing fails once the token is gone.
- A newly registered publisher expires unless it completes a successful publish within **2 days**. Register `publish.yml` shortly before a release is due. If it expires, delete it and register it again.
- Publishing needs npm 11.5.1 or newer and a GitHub-hosted runner. Each workflow checks the npm version before it publishes.
- `repository.url` in `package.json` must match the GitHub repository exactly.
- npm validates the workflow filename, so renaming either workflow file breaks publishing until its trusted publisher entry is recreated.

If a publish fails with an authentication error, check the trusted publisher entries and their expiry first. To recover a release after fixing them, re-run `Publish to NPM` with `workflow_dispatch` and the existing tag.

The workflows do not read `NPM_TOKEN`. Keep the secret only so a rollback can restore publishing. Once both workflows have published once through OIDC, delete it and revoke the npm token.

**Rollback:** to return to token authentication, revert the change that introduced Trusted Publishing and make sure an `NPM_TOKEN` secret with publish access is configured. If the secret was already deleted, create a new npm token with publish access and store it as `NPM_TOKEN` first. If the package's publishing access was set to disallow tokens, switch it back to allow a granular access token with bypass 2FA in the package's npm settings, or token publishing stays blocked. The workflows no longer read that secret.

## Preview Releases

### Nightly preview

- Nightly preview releases run automatically from the `preview` branch every night at midnight Pacific Time (08:00 UTC).
- The npm dist-tag is `preview`.
- Version format is `<base>-nightly-<UTC timestamp>`, for example: `4.0.0-nightly-20251007080238`.

### Merging to `preview`

### Updating APIs
API specs come from the bundles the ECOM monorepo commits for each API. Setup (a local `.env` with the ECOM location) and the full contract are in [docs/ecom-spec-contract.md](docs/ecom-spec-contract.md); copy `.env.example` to start. The ECOM values are internal and not in this repo; ask the SDK maintainers for them. Updating APIs needs network access to ECOM, so it runs locally, not in CI.

- **Refresh every API for an ECOM release:** `yarn updateApis --ecom-version 27.1`. This pulls the `release.27.1` branch and rewrites the `# APIs for ECOM vXX.Y` header in `api-versions.txt`.
- **Test one API from your ECOM branch:** `yarn updateApis --api shopper-baskets-oas-v1 --ref my-feature-branch`. Only that API in `apis/` changes. `--ref` can be a branch, tag, or full commit SHA. Your branch must carry a regenerated, committed bundle for the API; a change to the spec sources alone is not picked up (see [docs/ecom-spec-contract.md](docs/ecom-spec-contract.md)).

To add a new API, add a `<api-asset-id-with-version-suffix>=<bundle location>` line to `api-versions.txt`, where the location is the API's directory under the ECOM bundles directory (for example `shopper-newfeature-oas-v1=shopper/<family>/shopper-newfeature/v1`), then run one of the commands above. The key is the allow-list of APIs the SDK ships.

#### Update and Check SDK before merging:

Before merging any changes into `preview`, SDK generation must pass locally:

```
yarn install
yarn clean
yarn renderTemplates
yarn build:lib
yarn test
```

- Verify generated output under `src/lib/<apiName>/apis/DefaultApi.ts`:
  - New endpoints exist
  - New parameters are present where expected

If generation or build fails, fix issues before opening/merging a PR to `preview`.

For guidance on adding new API features or introducing new APIs, see [Adding or Updating APIs](#adding-or-updating-apis).

## Adding or Updating APIs

`apis/` is generated by `yarn updateApis`; don't edit it by hand, because the next update replaces it.

- **New API features (existing APIs):** land the spec change and its regenerated bundle in ECOM, then pull it with `yarn updateApis --api <key> --ref <branch|tag|sha>`.
- **New APIs:** add the API's line to `api-versions.txt` (see [Updating APIs](#updating-apis)), then run `yarn updateApis`.

## Usage

An example React App is available at `./src/environment/App` directory. To use the sample application, configure these parameters in `./src/environment/config.js` file.

> **Note:** These are required parameters.

| Parameter      | Description                                                                |
| -------------- | :------------------------------------------------------------------------- |
| clientId       | ID of the client account created with Salesforce Commerce.                 |
| organizationId | The unique identifier for your Salesforce identity.                        |
| shortCode      | Region-specific merchant ID.                                               |
| siteId         | Name of the site to access data from, for example, RefArch or SiteGenesis. |

```javascript
/**
 * Configure required parameters
 *
 * To learn more about the parameters please refer to https://developer.salesforce.com/docs/commerce/commerce-api/guide/get-started.html
 */
// Create a configuration to use when creating API clients
const config = {
  proxy: 'https://localhost:3000',
  headers: {},
  parameters: {
    clientId: '<your-client-id>',
    organizationId: '<your-org-id>',
    shortCode: '<your-short-code>',
    siteId: '<your-site-id>',
  },
};
```

Launch the sample application using `yarn start`. Access the sample application using a new browser window at this URL `localhost:3000`.

## Testing

Two types of tests occur when running `yarn test`. First, unit tests are executed with jest including an enforced coverage level. This is all tests not contained within the sample app path of `src/environment`. If that passes, tests within the sample app path are executed using the `react-scripts` configuration. These allow for testing of the SDK within a sample React application.

## Issues

If you’re experiencing an issue, check the open issues first. If someone hasn’t already raised the same issue, file a new issue with a description of the problem and describe the steps to reproduce it. If you require an urgent response to your issue, file a support ticket with [Salesforce Commerce Cloud](https://help.salesforce.com/). You can also create an issue to request a new feature.

## Submit a Pull Request

> **Note**: All your commits must be signed. To learn how to set up commit signing, see this help doc from GitHub: [Managing Commit Signature Verification](https://docs.github.com/en/authentication/managing-commit-signature-verification).

1. Create an issue.
2. Create a fork of this repository.
3. Create a branch off the `main` branch.
4. Add your changes to your branch.
5. Create a pull request against the `main` branch.

## Best Practices

- To reduce merge conflicts, squash and rebase your branch before submitting your pull request.
- In your pull request, include:
  - A brief description of the problem and your solution
  - Steps to reproduce
  - Screenshots
  - Error logs (if applicable)
- Make sure that your code builds successfully and passes the unit tests.
- Monitor your pull requests. Respond in a timely manner to any comments, questions, and change requests.

## Review Process

After submitting a pull request, the team will review it and consider it for merging.

The team periodically closes any abandoned pull requests that they find.
