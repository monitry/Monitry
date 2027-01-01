// One place for URLs and names, so changing the repo, domain or contact touches a single file.
// REPO_URL assumes the repo is public. If it stays private, the install steps in the docs have nothing to clone.
export const REPO_URL = "https://github.com/monitry/Monitry";
export const ISSUES_URL = `${REPO_URL}/issues`;
// The Mac app (.dmg) is attached to a GitHub Release by .github/workflows/build-mac.yml when a version tag (v1.0.0) is pushed.
// Until the first release exists this link shows a 404, so publish a release before deploying the site.
export const DOWNLOAD_URL = `${REPO_URL}/releases/latest`;
export const APP_DATA_FOLDER = "~/Library/Application Support/Onitry";
export const CLONE_URL = `${REPO_URL}.git`;
export const ANTHROPIC_PRIVACY_URL = "https://www.anthropic.com/legal/privacy";
export const ANTHROPIC_CONSOLE_URL = "https://console.anthropic.com/";
export const PRODUCT = "Onitry";
export const LAST_UPDATED = "2026-11-26"; // shown on the terms page; update when it changes
export const PRIVACY_UPDATED = "2026-12-28"; // shown on the privacy pages (#/privacy, #/<product>/privacy); update when one changes

// The Chrome extensions (Inkwell and Timecheck) are in the same repo as the app since 2026-12-27, in its inkwell/ and
// timecheck/ folders (before that: Craig47313/ChromeExtensionTest).
export const EXTENSIONS_REPO_URL = "https://github.com/monitry/Monitry";
export const EXTENSIONS_ISSUES_URL = `${EXTENSIONS_REPO_URL}/issues`;
// main holds the extensions since 2027-01-01 (fast-forwarded to the work branch; before that main didn't have them).
// main lags the work branch until the owner moves it: bring it up to date before deploying the site.
export const EXTENSIONS_ZIP_URL = `${EXTENSIONS_REPO_URL}/archive/refs/heads/main.zip`;
// Chrome Web Store pages. Empty until the store approves each item; the pages then show a "coming soon" note instead of
// a button. Paste the listing URL (https://chromewebstore.google.com/detail/...) here once it exists.
export const INKWELL_STORE_URL = "";
export const TIMECHECK_STORE_URL = "";
