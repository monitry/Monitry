import styles from "./Legal.module.css";
import { PRIVACY_UPDATED } from "../site.js";
import { POLICY_IDS, POLICY_NAMES, policyHref } from "../routes.js";
import Overview from "./privacy/Overview.jsx";
import FullFocusPolicy from "./privacy/FullFocusPolicy.jsx";
import ClassWatchPolicy from "./privacy/ClassWatchPolicy.jsx";
import InkwellPolicy from "./privacy/InkwellPolicy.jsx";
import TimecheckPolicy from "./privacy/TimecheckPolicy.jsx";

const BODIES = { fullfocus: FullFocusPolicy, classwatch: ClassWatchPolicy, inkwell: InkwellPolicy, timecheck: TimecheckPolicy };

// #/privacy is the overview; #/<product>/privacy (or #/privacy/<product>) is that product's policy. App.jsx passes
// `policy` from routes.js. Every privacy page shows the same tabs, so each product's policy has a link of its own.
export default function Privacy({ policy }) {
  const current = BODIES[policy] ? policy : null;
  const Body = current ? BODIES[current] : Overview;
  const tabs = [{ id: null, label: "Overview", href: "#/privacy" }].concat(
    POLICY_IDS.map((id) => ({ id, label: POLICY_NAMES[id], href: policyHref(id) }))
  );
  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <p className={styles.label}>Privacy</p>
        <h1 className={styles.title}>{current ? `${POLICY_NAMES[current]} privacy policy` : "Privacy"}</h1>
        <p className={styles.meta}>Last updated {PRIVACY_UPDATED}</p>
        <nav aria-label="Privacy policies">
          <ul className={styles.tabs}>
            {tabs.map((t) => (
              <li key={t.label}>
                <a href={t.href} aria-current={t.id === current ? "page" : undefined}>
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Body />
      </div>
    </main>
  );
}
