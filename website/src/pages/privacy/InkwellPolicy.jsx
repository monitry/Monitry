import styles from "../Legal.module.css";
import { EXTENSIONS_ISSUES_URL } from "../../site.js";

// Inkwell (inkwell/). Linked as the privacy policy of the Chrome Web Store listing (docs/extensions/STORE.md), so every
// sentence must be true of inkwell/manifest.json, background.js, app.js and content/annotate.js. PRIVACY-EXTENSIONS.md
// at the repo root says the same in short; change both together.
export default function InkwellPolicy() {
  return (
    <>
      <p className={styles.notice}>
        This is the privacy policy of Inkwell, the free Chrome extension for notes, drawings and a graphing calculator in
        Chrome&rsquo;s side panel. It says in plain language what Inkwell does with your data, and was written from its
        code. It covers the Chrome Web Store version and the copy from the source.
      </p>

      <section className={styles.section}>
        <h2>The short version</h2>
        <ul>
          <li>
            <strong>Inkwell collects nothing.</strong> There is no account, no server, no analytics and no advertising,
            and Inkwell makes no network requests.
          </li>
          <li>What you write, draw and calculate stays in your Chrome profile, on your computer.</li>
          <li>It reads a web page only when you ask it to, and only the tab you&rsquo;re on.</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>What Inkwell stores, and where</h2>
        <ul>
          <li>Your notes: text notes, drawings and calculator notes, with the images you paste or drop into them.</li>
          <li>Clips you save from web pages: the text or link you saved, with the page&rsquo;s title and address.</li>
          <li>
            Drawings you make on web pages, stored with the page&rsquo;s address so they come back when you return to
            the page.
          </li>
          <li>Pictures of a page that you take with the 📷 button while drawing on it.</li>
          <li>Your settings, such as the theme and pen colours.</li>
        </ul>
        <p>
          All of it is kept in <code>chrome.storage.local</code>, which is part of your Chrome profile on your computer.
          Inkwell doesn&rsquo;t send it anywhere, and Chrome doesn&rsquo;t sync it between devices. If you use{" "}
          <strong>⋯ → Back up all notes</strong>, Chrome downloads a file to your computer; it goes nowhere else unless
          you send it somewhere yourself.
        </p>
      </section>

      <section className={styles.section}>
        <h2>What Inkwell can see</h2>
        <h3>When you ask it to</h3>
        <p>
          When you use Inkwell&rsquo;s right-click menu, its keyboard shortcut or its buttons on a page, Inkwell reads
          what it needs from <strong>that tab, at that moment</strong>:
        </p>
        <ul>
          <li>
            <strong>Save selection / link / this page to Inkwell:</strong> the selected text or the link, and the
            page&rsquo;s title and address, to make a new note.
          </li>
          <li>
            <strong>Draw on this page:</strong> Inkwell adds its drawing layer to the page. Your drawing is saved with
            the page&rsquo;s address.
          </li>
          <li>
            <strong>📷 while drawing:</strong> a picture of the visible part of the tab, saved as a note.
          </li>
        </ul>
        <p>
          Chrome gives Inkwell access to a tab only for the right-click or shortcut you used on it (Chrome&rsquo;s{" "}
          <code>activeTab</code>). To draw on a page from the side panel&rsquo;s button instead, Chrome may ask you to
          let Inkwell access sites; Inkwell uses that only to add the drawing layer when you press the button.
        </p>

        <h3>&ldquo;Notes for the site you&rsquo;re on&rdquo; (optional, off at first)</h3>
        <p>
          This is off until you press <strong>Turn on</strong> in the side panel, and Chrome asks you first. With it,
          Inkwell can see the address of the tab you&rsquo;re looking at, so the panel can list the notes and drawings
          you saved from that site, mark the ones from that exact page, and show a count on Inkwell&rsquo;s toolbar
          icon. The address is only compared with your own saved notes, on your computer. It isn&rsquo;t stored unless
          you make a note for the page, and it&rsquo;s never sent anywhere. Inkwell doesn&rsquo;t yet have a switch to
          turn this off again; removing Inkwell resets it (back up your notes first).
        </p>
        <p>Inkwell doesn&rsquo;t read your browsing history or any page you haven&rsquo;t asked it to use.</p>
      </section>

      <section className={styles.section}>
        <h2>Inkwell and Timecheck</h2>
        <p>
          If you also use <a href="#/timecheck">Timecheck</a> and approve the connection in Timecheck&rsquo;s settings,
          the two extensions can send each other messages inside your browser. Inkwell can ask Timecheck how long
          you&rsquo;ve spent on an activity and add a block to your Timecheck queue. Timecheck can write your
          reflections into a &ldquo;Timecheck journal&rdquo; note in Inkwell and open that note. Inkwell accepts
          messages only from Timecheck. None of it leaves your computer.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Sharing</h2>
        <p>
          Nothing is sold, shared or transferred to anyone. Nothing is used for advertising, for credit decisions, or
          for any purpose other than the features described here. Nobody, including the developer, can see your
          notes.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Removing your data</h2>
        <p>
          Removing Inkwell from Chrome deletes everything it stored. You can also delete notes and drawings one by one
          inside Inkwell.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Children</h2>
        <p>
          Students of any age can use Inkwell. Since it collects no personal information, it collects none from children
          either.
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
