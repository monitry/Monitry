import { useEffect, useState } from "react";
import Nav from "./components/Nav.jsx";
import Home, { SiteFooter } from "./pages/Home.jsx";
import FullFocus from "./pages/FullFocus.jsx";
import ClassWatch from "./pages/ClassWatch.jsx";
import Inkwell from "./pages/Inkwell.jsx";
import Timecheck from "./pages/Timecheck.jsx";
import Docs from "./pages/Docs.jsx";
import About from "./pages/About.jsx";
import Privacy from "./pages/Privacy.jsx";
import Terms from "./pages/Terms.jsx";
import { parseRoute, POLICY_NAMES } from "./routes.js";

// Pages live at #/docs, #/about, … so every page has a shareable link and the browser's back button works.
// (A hash router needs no server rewrites, so it also works on GitHub Pages and any static host.)
export const PAGES = { home: Home, fullfocus: FullFocus, classwatch: ClassWatch, inkwell: Inkwell, timecheck: Timecheck, docs: Docs, about: About, privacy: Privacy, terms: Terms };

const TITLES = {
  home: "Stay on task. Automatically.",
  fullfocus: "Full Focus",
  classwatch: "ClassWatch",
  inkwell: "Inkwell",
  timecheck: "Timecheck",
  docs: "Documentation",
  about: "About",
  privacy: "Privacy",
  terms: "Terms",
};

export const hrefFor = (id) => (id === "home" ? "#/" : `#/${id}`);

// "#/docs/install" is the docs page, scrolled to its Install section; "#/inkwell/privacy" is Inkwell's privacy policy
// (routes.js, tested in website/tests/routes.test.js).
const routeFromHash = () => parseRoute(window.location.hash, Object.keys(PAGES));

// Pages call onNav("docs") to move around; it just changes the URL.
const onNav = (id) => {
  window.location.hash = hrefFor(id);
};

export default function App() {
  const [route, setRoute] = useState(routeFromHash);
  const { page, section, policy } = route;

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // After every route change: top of the page, or the requested section. #/docs/<s> scrolls to id="sec-<s>"; on the other
  // pages #/<page>/<s> scrolls to id="<s>" (e.g. #/inkwell/install). #/<product>/privacy is a page of its own.
  useEffect(() => {
    const target = section && document.getElementById(page === "docs" ? `sec-${section}` : section);
    if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [page, section, policy]);

  useEffect(() => {
    if (policy) document.title = `${POLICY_NAMES[policy]} privacy policy — Onitry`;
    else document.title = page === "home" ? `Onitry — ${TITLES.home}` : `${TITLES[page]} — Onitry`;
  }, [page, policy]);

  const Page = PAGES[page];
  return (
    <>
      <Nav current={page} />
      <Page onNav={onNav} policy={policy} />
      <SiteFooter />
    </>
  );
}
