import styles from "../Legal.module.css";
import { ISSUES_URL } from "../../site.js";
import { POLICY_NAMES, policyHref } from "../../routes.js";

// One line per product; the facts are the policies' own "short version".
const SUMMARIES = {
  fullfocus:
    "The Onitry app for Mac. Each check sends a screenshot of your main screen to Anthropic with your own API key. A few small text files stay on your Mac; no screenshot is saved.",
  classwatch:
    "Experimental. Sends cropped photos of the screens a camera sees to Anthropic with your own API key, and keeps text logs on your Mac.",
  inkwell: "Chrome extension. Collects nothing: your notes and drawings stay in your browser, and it makes no network requests.",
  timecheck:
    "Chrome extension. Collects nothing: your plan stays in your browser, and the Chrome Web Store version makes no network requests.",
};

export default function Overview() {
  return (
    <>
      <section className={styles.section}>
        <h2>Each product has its own policy</h2>
        <p>
          None of them has an account or an Onitry server. Pick the one you use; each has its own link, which you can
          share.
        </p>
        <ul className={styles.policyList}>
          {Object.entries(SUMMARIES).map(([id, text]) => (
            <li key={id}>
              <a href={policyHref(id)}>{POLICY_NAMES[id]} privacy policy</a>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} id="website">
        <h2>This website</h2>
        <p>
          This site is a set of static pages. Its code sets no cookies, stores nothing in your browser, has no accounts
          or forms, and loads no analytics, ads, third-party scripts or web fonts. The company that hosts the files may
          keep ordinary server logs (such as your IP address and the pages requested), as any host does. Links to GitHub
          and Anthropic leave this site, and their own policies apply there.
        </p>
        <p>
          If you open an issue on GitHub, it is public. Leave out screenshots and anything from your <code>data</code>{" "}
          folder that you would not want others to read.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Questions and changes</h2>
        <p>
          Ask on{" "}
          <a href={ISSUES_URL} target="_blank" rel="noreferrer">
            GitHub Issues
          </a>
          . If a policy changes, the date at its top changes.
        </p>
      </section>
    </>
  );
}
