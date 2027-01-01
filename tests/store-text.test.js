// Run with: node --test tests/*.test.js
// docs/extensions/store-description-*.txt are pasted as is into the Chrome Web Store dashboard's Description field.
// Timecheck 0.9.0 was rejected on 2026-12-31 ("Spam and Placement in the Store", reference Yellow Argon: "excessive
// keywords in the item's description") for naming its default gated sites. Google's keyword-spam guidance: no lists of
// sites or brands, and no keyword more than 5 times. See docs/extensions/STORE.md.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const text = (name) => fs.readFileSync(path.join(root, 'docs/extensions', `store-description-${name}.txt`), 'utf8');

// Names of the sites Timecheck gates by default, from its host permissions: "*://*.youtube.com/*" gives "youtube".
// One-letter names (x.com) can't be told apart from ordinary text, so they are left out.
const gatedSites = JSON.parse(fs.readFileSync(path.join(root, 'timecheck/manifest.json'), 'utf8'))
  .host_permissions.map((h) => /^\*:\/\/\*\.([a-z0-9-]+)\.[a-z]+\/\*$/.exec(h)?.[1])
  .filter((name) => name && name.length > 1);

// Words that say nothing about the product; only the rest count as keywords.
const FUNCTION_WORDS = new Set(('your with when what that this from there they have will them then than into only also '
  + 'each every just like does here were been some more most such over very which while where until').split(' '));

test('both store descriptions fit the Description field (16,000 characters)', () => {
  for (const name of ['inkwell', 'timecheck']) {
    const t = text(name);
    assert.ok(t.trim().length > 200, `${name}: there is a description`);
    assert.ok(t.length <= 16000, `${name}: ${t.length} characters`);
  }
});

test('the Timecheck description names none of the sites it gates by default', () => {
  assert.ok(gatedSites.includes('youtube') && gatedSites.length >= 8, `site names read from the manifest: ${gatedSites}`);
  const t = text('timecheck').toLowerCase();
  for (const site of gatedSites) assert.doesNotMatch(t, new RegExp(`\\b${site}\\b`), `"${site}" is in the description`);
});

test('the Timecheck description uses no keyword more than 5 times', () => {
  const counts = {};
  for (const w of text('timecheck').toLowerCase().match(/[a-z]{4,}/g)) {
    if (!FUNCTION_WORDS.has(w)) counts[w] = (counts[w] || 0) + 1;
  }
  assert.deepEqual(Object.entries(counts).filter(([, n]) => n > 5), []);
});
