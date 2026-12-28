import styles from "../Legal.module.css";
import { ANTHROPIC_CONSOLE_URL, ANTHROPIC_PRIVACY_URL } from "../../site.js";

// ClassWatch (classwatch/, experimental). Written from classwatch/room_cli.py and classwatch/room/ (see docs/WEBSITE_BRIEF.md).
export default function ClassWatchPolicy() {
  return (
    <>
      <p className={styles.notice}>
        This policy covers ClassWatch, an experimental tool that runs on your Mac. It describes in plain language what
        ClassWatch does with the pictures it takes. It was written from the code. It is a description, not a legal
        document and not legal advice.
      </p>

      <section className={styles.section}>
        <h2>The short version</h2>
        <ul>
          <li>
            ClassWatch points a camera at a room and finds the laptop and monitor screens in it. For each screen it
            sends a cropped photo to Anthropic, using your own API key.
          </li>
          <li>
            It has no accounts and no server of its own. Camera frames are not saved. It keeps text logs and a report on
            your Mac.
          </li>
          <li>
            It observes other people. Use it only where they know and agree, and where your school, workplace and
            local rules allow it.
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>What it sees and sends</h2>
        <p>
          ClassWatch reads frames from a camera. Frames are held in memory and are not saved. A detection model that
          runs on your Mac finds laptops and monitors in each frame. For each one it found, ClassWatch sends Anthropic
          a cropped JPEG (at most 800 pixels wide), the task, the last 10 lines of that screen&rsquo;s log and its
          running notes, using your key. The crop can include part of whatever is beside the screen.
        </p>
        <p>
          Once data reaches Anthropic, Anthropic&rsquo;s own policies apply, including how long they keep it. ClassWatch
          does not control that. Read{" "}
          <a href={ANTHROPIC_PRIVACY_URL} target="_blank" rel="noreferrer">
            Anthropic&rsquo;s privacy policy
          </a>{" "}
          before you start.
        </p>
        <p>
          The first run downloads detection model weights; that download is made by the <code>ultralytics</code>{" "}
          library, not by ClassWatch&rsquo;s own code.
        </p>
      </section>

      <section className={styles.section}>
        <h2>What stays on your Mac</h2>
        <ul>
          <li>
            One text log per screen (<code>data/room/screen-1.txt</code> and so on). The logs are kept between runs and
            added to.
          </li>
          <li>
            A Markdown report, written when you press Ctrl+C (<code>data/room/report.md</code>, unless you chose another
            path with <code>--report-path</code>).
          </li>
          <li>
            Your API key is not in these files. ClassWatch reads the key the Onitry app saved in the macOS Keychain, or
            the <code>ANTHROPIC_API_KEY</code> environment variable.
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>Other people</h2>
        <p>
          The screens and people in the room are not you. You are responsible for telling them, getting their
          agreement, and following the rules that apply where you use it. See the <a href="#/terms">Terms</a> and the{" "}
          <a href="#/classwatch">ClassWatch page</a>.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Deleting your data</h2>
        <ol>
          <li>
            <strong>Logs and report.</strong> Delete the <code>data/room</code> folder. If you passed{" "}
            <code>--report-path</code>, delete that report too.
          </li>
          <li>
            <strong>Your key.</strong> It is the Onitry app&rsquo;s key; see the{" "}
            <a href="#/fullfocus/privacy">Full Focus privacy policy</a> to remove it from the Keychain, or delete it in
            the{" "}
            <a href={ANTHROPIC_CONSOLE_URL} target="_blank" rel="noreferrer">
              Anthropic Console
            </a>
            .
          </li>
        </ol>
        <p>
          ClassWatch cannot delete anything Anthropic received. For that, follow the process in Anthropic&rsquo;s privacy
          policy.
        </p>
      </section>
    </>
  );
}
