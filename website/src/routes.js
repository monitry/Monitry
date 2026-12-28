// Hash routes, kept apart from App.jsx so `node --test website/tests/*.test.js` can check them without a browser.
//
//   #/                     home
//   #/<page>               a page (inkwell, docs, privacy, …)
//   #/<page>/<s>           that page, scrolled to id="<s>" (#/docs/<s> scrolls to id="sec-<s>")
//   #/<product>/privacy    that product's privacy policy (the page "privacy" with policy = <product>)
//   #/privacy/<product>    the same policy (so either order works)
//
// The Chrome Web Store listings link #/inkwell/privacy and #/timecheck/privacy, so keep those working.

// Products with their own privacy policy, in the order of the tabs on the privacy pages.
export const POLICY_IDS = ["fullfocus", "classwatch", "inkwell", "timecheck"];

// Shown on the tabs, in headings and in the browser tab's title.
export const POLICY_NAMES = { fullfocus: "Full Focus", classwatch: "ClassWatch", inkwell: "Inkwell", timecheck: "Timecheck" };

export const policyHref = (id) => `#/${id}/privacy`;

// pageIds: the ids App.jsx knows (Object.keys(PAGES)). Returns { page, section, policy }.
export function parseRoute(hash, pageIds) {
  const [id = "", section = ""] = String(hash || "")
    .replace(/^#\/?/, "")
    .split(/[?#]/)[0]
    .split("/");
  if (pageIds.includes("privacy")) {
    if (POLICY_IDS.includes(id) && section === "privacy") return { page: "privacy", section: "", policy: id };
    if (id === "privacy" && POLICY_IDS.includes(section)) return { page: "privacy", section: "", policy: section };
  }
  if (!pageIds.includes(id)) return { page: "home", section: "", policy: null };
  return { page: id, section, policy: null };
}
