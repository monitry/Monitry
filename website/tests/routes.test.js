// node --test website/tests/*.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRoute, policyHref, POLICY_IDS } from "../src/routes.js";

const PAGES = ["home", "fullfocus", "classwatch", "inkwell", "timecheck", "docs", "about", "privacy", "terms"];
const route = (hash) => parseRoute(hash, PAGES);

test("a product's privacy policy, in either order", () => {
  for (const id of POLICY_IDS) {
    assert.deepEqual(route(`#/${id}/privacy`), { page: "privacy", section: "", policy: id });
    assert.deepEqual(route(`#/privacy/${id}`), { page: "privacy", section: "", policy: id });
    assert.deepEqual(route(policyHref(id)), { page: "privacy", section: "", policy: id });
  }
  // The links on the Chrome Web Store listings.
  assert.equal(route("#/inkwell/privacy").policy, "inkwell");
  assert.equal(route("#/timecheck/privacy").policy, "timecheck");
});

test("the privacy overview, and its sections", () => {
  assert.deepEqual(route("#/privacy"), { page: "privacy", section: "", policy: null });
  assert.deepEqual(route("#/privacy/website"), { page: "privacy", section: "website", policy: null });
});

test("other sections still scroll", () => {
  assert.deepEqual(route("#/inkwell/install"), { page: "inkwell", section: "install", policy: null });
  assert.deepEqual(route("#/docs/privacy"), { page: "docs", section: "privacy", policy: null });
  assert.deepEqual(route("#/docs/install?x=1"), { page: "docs", section: "install", policy: null });
});

test("unknown and empty hashes go home", () => {
  for (const h of ["", "#", "#/", "#/nope", "#/nope/privacy", "#/about/privacy/extra"]) {
    const r = route(h);
    if (h === "#/about/privacy/extra") assert.deepEqual(r, { page: "about", section: "privacy", policy: null });
    else assert.deepEqual(r, { page: "home", section: "", policy: null });
  }
  assert.deepEqual(route(undefined), { page: "home", section: "", policy: null });
});
