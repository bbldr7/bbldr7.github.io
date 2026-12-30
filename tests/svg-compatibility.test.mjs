import { test } from 'node:test';
import assert from 'node:assert/strict';
import { optimize } from 'svgo';

test('SVGO still supports CSS selection and inline styles with updated dependencies', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><style>.sample{fill:red}</style><rect class="sample" width="10" height="10"/></svg>';
  const result = optimize(svg, { plugins: ['inlineStyles', 'removeDeprecatedAttrs'] });
  assert.match(result.data, /<rect/);
  assert.match(result.data, /fill:red/);
  assert.doesNotMatch(result.data, /<style>/);
});
