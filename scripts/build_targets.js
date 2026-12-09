#!/usr/bin/env node
// Builds one store bundle: node scripts/build_targets.js <target>  ->  dist/<target>/ (+ dist/<target>.zip)
// Each target gets only its own SDK tags/config so store builds never mix SDKs.
'use strict';
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');

const root = path.join(__dirname, '..');
const TARGETS = {
  // itch.io sells on the game page, not in-game: gems come from play only, shop keeps singles.
  itchio: {zip: true, head: "<script>window.GearixStore = 'itchio';</script>"},
  // Nekoland: platform SDK (cube payments), deployed with `neko deploy` from nekogame.json (build: dist/nekoland).
  // ONE store web: hosted by us (Cloudflare Pages), framed by the ONE store app. H5 SDK must load as a module in <head>.
  onestore: {
    head: `<script>window.GearixStore = 'onestore';</script><script type="module">import {createSDK} from 'https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js'; window.GearixOneStoreSdk = createSDK(); window.dispatchEvent(new Event('gearix-onestore-sdk'));</script>`,
    // Response header (meta tags are ignored): let the ONE store app and its review tool frame the game.
    files: {'_headers': '/*\n  Content-Security-Policy: frame-ancestors https://*.onestore.co.kr https://*.onestore.net\n'},
  },
  nekoland: {head: "<script src=\"/__neko/sdk.js\"></script><script>window.GearixStore = 'nekoland';</script>"},
};

const target = process.argv[2];
if (!TARGETS[target]) {
  console.error(`usage: node scripts/build_targets.js <${Object.keys(TARGETS).join('|')}>`);
  process.exit(1);
}

const out = path.join(root, 'dist', target);
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
// LEVELS_API=<worker url> points the build at the shared-levels server (server/README.md).
const api = process.env.LEVELS_API ? `<script>window.GearixLevelsApi = ${JSON.stringify(process.env.LEVELS_API.replace(/\/$/, ''))};</script>` : '';
// ITCH_URL=https://<user>.itch.io/<game> turns on the in-game support buttons (itch.io donation dialog).
const support = target === 'itchio' && process.env.ITCH_URL ? `<script>window.GearixSupportUrl = ${JSON.stringify(process.env.ITCH_URL.replace(/\/$/, '') + '/donate')};</script>` : '';
// CF_BEACON=<Cloudflare Web Analytics token> adds page-view analytics (itch and ONE store; Nekoland gets its own platform metrics).
const beacon = ['itchio', 'onestore'].includes(target) && process.env.CF_BEACON ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({token: process.env.CF_BEACON})}'></script>` : '';
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
fs.writeFileSync(path.join(out, 'index.html'), html.replace('</head>', `${TARGETS[target].head || ''}${api}${support}${beacon}\n</head>`));
for (const [name, body] of Object.entries(TARGETS[target].files || {})) fs.writeFileSync(path.join(out, name), body);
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
