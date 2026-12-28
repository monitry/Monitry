import styles from "../Legal.module.css";
import { EXTENSIONS_ISSUES_URL } from "../../site.js";

// Timecheck (timecheck/). Linked as the privacy policy of the Chrome Web Store listing (docs/extensions/STORE.md), so every
// sentence must be true of timecheck/manifest.json, planner-bg.js, today.js and lib/, and of the store build that
// scripts/build-store.js makes (no Onitry: no nativeMessaging, no 127.0.0.1). PRIVACY-EXTENSIONS.md at the repo root says
// the same in short; change both together.
export default function TimecheckPolicy() {
  return (
    <>
      <p className={styles.notice}>
        This is the privacy policy of Timecheck, the free Chrome extension for planning a school day, focus blocks and a
        gate for distracting sites. It says in plain language what Timecheck does with your data, and was written from
        its code. It covers the Chrome Web Store version and the copy from the source.
      </p>

      <section className={styles.section}>
        <h2>The short version</h2>
        <ul>
          <li>
            <strong>Timecheck collects nothing.</strong> There is no account, no server, no analytics and no
            advertising. The Chrome Web Store version makes no network requests.
          </li>
          <li>Your plan, your log and your settings stay in your Chrome profile, on your computer.</li>
          <li>
            The copy from the source can also talk to the Onitry app on the same computer, if you install and pair it.
            That is described at the end.
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>What Timecheck stores, and where</h2>
        <ul>
          <li>Your tasks, your class schedule and your activities.</li>
          <li>
            Your focus blocks and breaks, and the log of what you did, including the sites you took a pass for and the
            reason you typed.
          </li>
          <li>Your end-of-day answers, such as how the day went.</li>
          <li>Your list of distracting sites and your settings.</li>
          <li>
            An off-switch code, if you set one, stored only as a salted hash (SHA-256), never as the code itself.
          </li>
        </ul>
        <p>
          All of it is kept in <code>chrome.storage.local</code>, which is part of your Chrome profile on your computer.
          Timecheck doesn&rsquo;t send it anywhere, and Chrome doesn&rsquo;t sync it between devices. If you use{" "}
          <strong>⚙ → Export backup</strong>, Chrome downloads a file to your computer; it goes nowhere else unless you
          send it somewhere yourself.
        </p>
      </section>

      <section className={styles.section}>
        <h2>What Timecheck can see</h2>
        <ul>
          <li>
            <strong>Distracting sites.</strong> While a focus block runs, Chrome sends visits to the sites on your list to
            Timecheck&rsquo;s own gate page instead. Timecheck sets that rule with Chrome&rsquo;s{" "}
            <code>declarativeNetRequest</code>; it doesn&rsquo;t read the pages or your browsing history. Timecheck has
            access to the sites on its starting list (such as YouTube, Reddit, Instagram, TikTok, X, Netflix, Twitch and
            Facebook) so the rule can work there. When you add a site of your own, Chrome asks you to allow that site.
          </li>
          <li>
            <strong>Whether you&rsquo;re at the computer.</strong> Timecheck asks Chrome whether the computer has been
            used in the last two minutes (Chrome&rsquo;s <code>idle</code> state: active, idle or locked). It never sees
            what you type or click.
          </li>
          <li>
            <strong>&ldquo;Every new tab&rdquo; (optional).</strong> If you choose to open the planner in every new tab,
            Chrome asks you first. Timecheck then checks only whether a new tab is Chrome&rsquo;s New Tab page, and if
            so shows the planner in it.
          </li>
        </ul>
        <p>
          Reminders and the end-of-block alarm are shown and played by Chrome on your computer{" "}
          (<code>notifications</code>, <code>alarms</code>, <code>offscreen</code>).
        </p>
      </section>

      <section className={styles.section}>
        <h2>Timecheck and Inkwell</h2>
        <p>
          If you also use <a href="#/inkwell">Inkwell</a>, it asks to connect, and nothing happens until you approve it
          in Timecheck&rsquo;s settings. After that, Timecheck answers only that copy of Inkwell: it can tell Inkwell how
          long you&rsquo;ve spent on an activity and add a block to your queue when Inkwell asks, and it can write your
          reflections into a journal note in Inkwell. The messages stay inside your browser.
        </p>
      </section>

      <section className={styles.section}>
        <h2>The copy from the source: the Onitry link</h2>
        <p>
          This applies only to Timecheck loaded from its source code, not to the Chrome Web Store version, which has no
          Onitry link. If you install the <a href="#/fullfocus">Onitry</a> app on your Mac and pair it with the code it
          shows, Timecheck talks to it on your own computer (<code>127.0.0.1</code>, port 47323): to start, pause and
          stop monitoring for a focus block, sending the task and what&rsquo;s due, and to show Onitry&rsquo;s status.
          Timecheck can also start the Onitry app through Chrome&rsquo;s native messaging.
        </p>
        <p>
          If you ask Onitry to write your weekly review, Timecheck sends Onitry the week&rsquo;s summary (totals, task
          names, the reasons you gave for gate passes, check-in moods), and Onitry sends it to Anthropic with your own
          API key. That part is covered by the <a href="#/fullfocus/privacy">Full Focus privacy policy</a>. Without
          Onitry, nothing is sent.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Sharing</h2>
        <p>
          Nothing is sold, shared or transferred to anyone. Nothing is used for advertising, for credit decisions, or for
          any purpose other than the features described here. Nobody, including the developer, can see your plan.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Removing your data</h2>
        <p>
          Removing Timecheck from Chrome deletes everything it stored. You can also delete tasks one by one inside
          Timecheck.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Children</h2>
        <p>
          Students of any age can use Timecheck. Since it collects no personal information, it collects none from
          children either.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Changes and contact</h2>
        <p>
          If this policy changes, the new version will be posted here with a new date. Questions: open an issue on{" "}
          <a href={EXTENSIONS_ISSUES_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
          .
        </p>
      </section>
    </>
  );
}
