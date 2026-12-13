import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const formJs = fs.readFileSync(path.join(process.cwd(), 'public', 'js', 'form.js'), 'utf8');
const modalsJs = fs.readFileSync(path.join(process.cwd(), 'public', 'js', 'modals.js'), 'utf8');

const phoneFnMatch = formJs.match(/function formatUkrainianPhone[\s\S]*?\n    \}/);
const formatUkrainianPhone = new Function(
  'raw',
  'isDeleting',
  `${phoneFnMatch[0]}\nreturn formatUkrainianPhone(raw, isDeleting);`,
);

describe('landing scripts invariants', () => {
  it('formats and deletes Ukrainian phone numbers without getting stuck', () => {
    const cases = [
      ['+', false, '+'],
      ['3', false, '+3'],
      ['38', false, '+38'],
      ['380', false, '+380'],
      ['0', false, '+380'],
      ['0671234567', false, '+380 (67) 123-45-67'],
      ['671234567', false, '+380 (67) 123-45-67'],
      ['+380 (67', true, '+380 (67'],
      ['+380 (6', true, '+380 (6'],
      ['+38', true, '+38'],
      ['+3', true, '+3'],
      ['', true, ''],
    ];

    for (const [raw, del, expected] of cases) {
      const res = formatUkrainianPhone(raw, del);
      const actual = typeof res === 'string' ? res : res.formatted;
      assert.equal(actual, expected, `Input ${raw} (del=${del})`);
    }
  });

  it('uses the same Telegram username regex as the server', () => {
    assert.match(formJs, /const TG_RE = \/\^@\[A-Za-z\]\[A-Za-z0-9_\]\{3,31\}\$\/;/);
  });

  it('uses absolute /images/ paths in modals.js', () => {
    assert.doesNotMatch(modalsJs, /imageSrc:\s*'images\//);
    assert.match(modalsJs, /imageSrc:\s*'\/images\/product-comb\.jpg'/);
    assert.match(modalsJs, /imageSrc:\s*'\/images\/product-opener\.jpg'/);
    assert.match(modalsJs, /imageSrc:\s*'\/images\/product-freshener\.jpg'/);
  });
});
