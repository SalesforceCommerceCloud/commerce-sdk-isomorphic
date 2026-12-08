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
// A duplicate `export type` fails the SDK build, so assert exactly one rather than at least one.
const countDeclarations = (source: string): number =>
  source.split('export type ChangeTypeEnum =').length - 1;

describe('generated code for a model with an inline-enum property and a schema-level oneOf', () => {
  const fixtureSpec = path.join(__dirname, 'fixtures/enum-model-property.yaml');
  const templateDir = path.join(__dirname, '../templatesOas');
  let outputDir: string;
  let generatedModel: string;
  let generatedIndex: string;

  beforeAll(() => {
    outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'enum-model-property-'));
    generateFromOas.generateFromOas({
      inputSpec: fixtureSpec,
      outputDir,
      templateDir,
      flags: '--reserved-words-mappings delete=delete',
    });
    generatedModel = fs.readFileSync(
      path.join(outputDir, 'models/Change.ts'),
      'utf8'
    );
    generatedIndex = fs.readFileSync(path.join(outputDir, 'index.ts'), 'utf8');
  }, 120000);

  afterAll(() => {
    fs.rmSync(outputDir, {recursive: true, force: true});
  });

  it('declares the enum type the property refers to', () => {
    expect(generatedModel).toContain('type: ChangeTypeEnum;');
    expect(countDeclarations(generatedModel)).toBe(1);
  });

  it('re-exports the enum type from the public types namespace', () => {
    expect(countDeclarations(generatedIndex)).toBe(1);
  });
});
