#!/usr/bin/env node
// Builds one store bundle: node scripts/build_targets.js <target>  ->  dist/<target>/ (+ dist/<target>.zip)
// Each target gets only its own SDK tags/config so store builds never mix SDKs.
'use strict';
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');

const root = path.join(__dirname, '..');
const TARGETS = {
  itchio: {zip: true}, // no SDK: plain browser build
};

const target = process.argv[2];
if (!TARGETS[target]) {
  console.error(`usage: node scripts/build_targets.js <${Object.keys(TARGETS).join('|')}>`);
  process.exit(1);
}

const out = path.join(root, 'dist', target);
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
fs.copyFileSync(path.join(root, 'index.html'), path.join(out, 'index.html'));
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), {
  recursive: true,
  filter: src => !src.endsWith('.DS_Store') && !src.includes(`${path.sep}fx${path.sep}src`),
});

let files = 0, bytes = 0;
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    files++;
    if (entry.isDirectory()) walk(full);
    else bytes += fs.statSync(full).size;
  }
})(out);
console.log(`dist/${target}: ${files} entries, ${(bytes / 1048576).toFixed(2)} MB`);

if (TARGETS[target].zip) {
  const zip = path.join(root, 'dist', `${target}.zip`);
  fs.rmSync(zip, {force: true});
  execFileSync('zip', ['-qr', zip, '.'], {cwd: out}); // index.html at zip root, as itch.io requires
  console.log(`dist/${target}.zip: ${(fs.statSync(zip).size / 1048576).toFixed(2)} MB`);
}
