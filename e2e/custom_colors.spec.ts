import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync } from 'fs';
import { resolve } from 'path';

const BUILT_CSS_DIR = resolve('.svelte-kit/output/client/_app/immutable/assets');

// Scan all built CSS rather than one file by name: hashes may contain `_`/`-`, and chunking is a bundler detail.
function readBuiltCss(): string {
  const cssFiles = readdirSync(BUILT_CSS_DIR).filter((fileName: string) =>
    fileName.endsWith('.css'),
  );

  expect(cssFiles.length, `No CSS files in ${BUILT_CSS_DIR}`).toBeGreaterThan(0);

  return cssFiles
    .map((fileName: string) => readFileSync(resolve(BUILT_CSS_DIR, fileName), 'utf-8'))
    .join('\n');
}

test.describe('Custom colors for TailwindCSS v4 configuration', () => {
  /**
   * Verify that custom theme values are generated in the build output
   * (.svelte-kit/output/client/_app/immutable/assets/*.css)
   *
   * Precondition: pnpm build executed
   */

  test('primary color is generated in CSS', () => {
    const css = readBuiltCss();

    expect(css).toMatch(/\.text-primary-[0-9]/);
    expect(css).toMatch(/\.bg-primary-[0-9]/);
  });

  test('atcoder color is generated', () => {
    const css = readBuiltCss();

    expect(css).toContain('bg-atcoder');
  });

  test('xs breakpoint media queries are generated in CSS', () => {
    const css = readBuiltCss();

    // Verify xs breakpoint media query is generated (26.25rem = 420px)
    // TailwindCSS v4 outputs range syntax: @media (width>=26.25rem) or @media (width >= 26.25rem)
    expect(css).toMatch(/@media\s*\(width\s*>=\s*26\.25rem\)/);
  });
});
