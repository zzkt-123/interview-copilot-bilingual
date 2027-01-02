'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('license notices are present and bundled by the build', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(pkg.build.files.includes('LICENSE'));
  assert.ok(pkg.build.files.includes('THIRD_PARTY_NOTICES.md'));
  const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8');
  const notices = fs.readFileSync(path.join(root, 'THIRD_PARTY_NOTICES.md'), 'utf8');
  const fontOfl = fs.readFileSync(path.join(root, 'src', 'renderer', 'fonts', 'OFL.txt'), 'utf8');
  assert.match(license, /MIT License/);
  assert.match(notices, /Copyright \(c\) 2026 ericwang915/);
  assert.match(notices, /Unofficial project/);
  assert.match(fontOfl, /SIL OPEN FONT LICENSE|Copyright 2020-2026 LXGW/i);
});
