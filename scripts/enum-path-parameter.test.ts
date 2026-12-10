/*
 * Copyright (c) 2026, Salesforce, Inc.
 * All rights reserved.
 * SPDX-License-Identifier: BSD-3-Clause
 * For full license text, see the LICENSE file in the repo root or https://opensource.org/licenses/BSD-3-Clause
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import {generateFromOas} from '@commerce-apps/raml-toolkit';

// Runs the real openapi-generator (needs a JDK and node_modules/.bin on PATH, as under `yarn test`)
// because the bug lives in the Mustache templates, which only the generator evaluates.
describe('generated code for an inline-enum path parameter', () => {
  const fixtureSpec = path.join(__dirname, 'fixtures/enum-path-parameter.yaml');
  const templateDir = path.join(__dirname, '../templatesOas');
  let outputDir: string;
  let generatedApi: string;

  beforeAll(() => {
    outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'enum-path-parameter-'));
    generateFromOas.generateFromOas({
      inputSpec: fixtureSpec,
      outputDir,
      templateDir,
      flags: '--reserved-words-mappings delete=delete',
    });
    generatedApi = fs.readFileSync(
      path.join(outputDir, 'apis/DefaultApi.ts'),
      'utf8'
    );
  }, 120000);

  afterAll(() => {
    fs.rmSync(outputDir, {recursive: true, force: true});
  });

  it('types the path parameter with the declared enum type', () => {
    const pathParameters =
      /export type getPageMetaTagsPathParameters = \{([^}]*)\}/.exec(
        generatedApi
      );

    expect(pathParameters).not.toBeNull();
    expect(pathParameters?.[1]).toContain('scope: GetPageMetaTagsScopeEnum;');
  });

  it('only references enum types that are declared', () => {
    expect(generatedApi).toContain('export type GetPageMetaTagsScopeEnum =');
    expect(generatedApi).not.toMatch(/:\s*ScopeEnum\b/);
  });
});
