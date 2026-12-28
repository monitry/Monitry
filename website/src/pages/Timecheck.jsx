import styles from "./Product.module.css";
import { StoreButton, InstallSteps } from "../components/ExtensionInstall.jsx";
import { EXTENSIONS_ISSUES_URL, TIMECHECK_STORE_URL } from "../site.js";

// Timecheck, the planner Chrome extension. Facts come from its code (timecheck/ in the extensions repo: lib/planner.js
// DEFAULT_SITES and DEFAULT_SETTINGS, the manifest, today.html, guard.html) and timecheck/README.md. The Chrome Web Store
// edition has no Onitry link (lib/edition.js), so the Onitry connection is described only as part of the version from source.

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

const STEPS = [
  {
    title: "Plan the queue",
    body: "Add what you need to do as blocks with a length. Timecheck works out when each one starts and ends from now, around your classes and anything pinned to a time.",
  },
  {
    title: "Press Start",
    body: "The queue runs itself: when a block ends an alarm rings and the next one starts. Pause, +5, Skip, Done and Break are on the card at the top.",
  },
  {
    title: "Stay off distractions",
    body: "During a block, YouTube, Reddit and other sites open a page that shows what you should be doing instead.",
  },
];

const GATE_MODES = [
  ["Smart (default)", "During focus blocks, and in work hours or school free blocks when something is due by tomorrow"],
  ["Focus", "Only during focus blocks"],
  ["Always", "All the time"],
  ["Off", "Never"],
];

export default function Timecheck() {
  return (
    <main className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.badges}>
          <span className={styles.badge}>Chrome extension</span>
          <span className={styles.badge}>Free &middot; no account &middot; stays on your computer</span>
        </div>
        <h1>Timecheck</h1>
        <p className={styles.lead}>
          Plan your school day around your class blocks, run focus blocks one after another, and keep YouTube and
          friends shut while you work.
        </p>
        <div className={styles.cta}>
          <StoreButton url={TIMECHECK_STORE_URL} name="Timecheck" />
          <button type="button" className={styles.btnOutline} onClick={() => scrollToId("install")}>
            How to install
          </button>
        </div>
      </section>

      <section className={styles.section} style={{ paddingTop: 0 }}>
        <div className={styles.wide}>
          <figure className={styles.shot}>
            <img
              src="shots/timecheck-1.webp"
              width="1280"
              height="800"
              alt="The Timecheck planner: a running focus block with 39:56 left and Pause, Done, +5, Skip, Stop and Break buttons; a queue of three more blocks with their times; the next seven days with A, B, C and D day letters; and a log."
            />
            <figcaption>The planner during a focus block, with the queue, the week and the log.</figcaption>
          </figure>
        </div>
      </section>

      {/* How it works */}
      <section className={`${styles.section} ${styles.alt}`}>
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>How it works</p>
          <h2 className={styles.sectionTitle}>A plan that runs itself</h2>
          <ol className={styles.steps}>
            {STEPS.map((s, i) => (
              <li className={styles.step} key={s.title}>
                <span className={styles.stepNum}>{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          <ul className={styles.plainList}>
            <li>
              <strong>The queue:</strong> drag to reorder, set each block&rsquo;s length, pin a block to a clock time, or
              paste several lines to add one block per line. It warns you when the plan runs past your cutoff.
            </li>
            <li>
              <strong>School schedule:</strong> set up your A/B/C/D block rotation once (or paste your timetable as text).
              Today&rsquo;s classes show as grey rows in the queue, the letter shows next to the date and on the week, and
              holidays pause the rotation.
            </li>
            <li>
              <strong>When a block ends</strong> with nothing next, the bar turns red with <em>Time&rsquo;s up</em> and
              rings again after 2 minutes. The toolbar badge counts down the minutes left.
            </li>
            <li>
              <strong>&ldquo;Nothing&rdquo; to do?</strong> A free-time list holds things to pick from instead of
              YouTube.
            </li>
          </ul>
        </div>
      </section>

      {/* The gate */}
      <section className={styles.section} id="gate">
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>The distraction gate</p>
          <h2 className={styles.sectionTitle}>Not now.</h2>
          <p className={styles.sectionSub}>
            YouTube, Reddit, Instagram, TikTok, X, Netflix, Twitch and Facebook are gated to start with, and you can add
            your own sites. A gated site opens a page with your current block and what&rsquo;s still to do.
          </p>
          <ul className={styles.plainList}>
            <li>
              To get through you write a reason, which goes in your log, and wait. The wait grows each time you come back.
              During a focus block you also type out a sentence, and passes last at most 5 minutes.
            </li>
            <li>
              <strong>Allow a page</strong> during a block: one YouTube video or one site you need opens without a pass
              while everything else stays gated. It&rsquo;s remembered for that activity.
            </li>
            <li>
              <strong>Breaks:</strong> press Break and pick 5 to 30 minutes. Every gated site opens, and when the break
              ends the alarm rings and the gate comes back. A daily break budget (45 minutes to start with) keeps breaks
              in check.
            </li>
            <li>
              <strong>Off-switch code:</strong> set a 4 to 6 digit code. Entering it turns the gate off for 15 minutes, an
              hour or the rest of the day, and a break past the day&rsquo;s budget needs it. The code is stored as a
              salted hash, each use is logged, and five wrong tries lock it for 5 minutes.
            </li>
          </ul>
          <h3 className={styles.subTitle}>When the gate is up</h3>
          <ul className={styles.plainList}>
            {GATE_MODES.map(([mode, when]) => (
              <li key={mode}>
                <strong>{mode}:</strong> {when}.
              </li>
            ))}
          </ul>
          <div className={styles.shotGrid}>
            <figure className={styles.shot}>
              <img
                src="shots/timecheck-3.webp"
                width="1280"
                height="800"
                loading="lazy"
                alt="Timecheck's gate page for youtube.com: Not now. It shows the current focus block, Calc problem set 4.3 with 40 minutes left, the list still to do, and a Back to work button."
              />
              <figcaption>What a gated site shows during a focus block.</figcaption>
            </figure>
            <figure className={styles.shot}>
              <img
                src="shots/timecheck-4.webp"
                width="1280"
                height="800"
                loading="lazy"
                alt="Timecheck's class blocks menu with one tab per day type and rows of start time, end time and class."
              />
              <figcaption>Setting up the class blocks for each day type.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Look back */}
      <section className={`${styles.section} ${styles.alt}`}>
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>Look back</p>
          <h2 className={styles.sectionTitle}>See where the time went</h2>
          <ul className={styles.plainList}>
            <li>
              <strong>Log:</strong> a timestamped log with daily stats, a check-in streak and the last 7 days.
            </li>
            <li>
              <strong>Activities:</strong> Timecheck learns the things you keep doing. Typing a block suggests them with
              their usual length; each has a page with time this week and overall, recent sessions and your reflections.
            </li>
            <li>
              <strong>Reflections:</strong> when a block ends, one line asks how it went. Skip it any time, or turn it off.
            </li>
            <li>
              <strong>Weekly review:</strong> the week in numbers: tasks done and missed per subject, focus time, gate
              passes and why, and your moods.
            </li>
            <li>
              <strong>Nudges:</strong> an idle check-in, a plan-your-afternoon reminder, a free-block nudge, a
              test-tomorrow reminder and an end-of-day check-in.
            </li>
            <li>
              <strong>With <a href="#/inkwell">Inkwell</a>:</strong> approve it once, and your reflections collect in one
              &ldquo;Timecheck journal&rdquo; note there. Any Inkwell note can be added to the queue.
            </li>
          </ul>
          <div className={styles.shotGrid}>
            <figure className={styles.shot}>
              <img
                src="shots/timecheck-5.webp"
                width="1280"
                height="800"
                loading="lazy"
                alt="The Timecheck planner on a Sunday: the queue, the next seven days with a chemistry test on Wednesday, and the log with a six-day check-in streak and the weekly review: 18 done, 10 hours 30 minutes in 18 blocks, 2 gate passes, and tasks done per subject."
              />
              <figcaption>Sunday&rsquo;s weekly review, next to what&rsquo;s coming up.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Getting started */}
      <section className={styles.section} id="guide">
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>Getting started</p>
          <h2 className={styles.sectionTitle}>The first five minutes</h2>
          <ol className={styles.plainList}>
            <li>
              Click the Timecheck button in the toolbar (or press <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>). It
              opens in the side panel; ⚙ → <em>Where it lives</em> can make it a pinned tab or your new-tab page instead.
            </li>
            <li>
              The built-in guide opens with a short tutorial. Start with <strong>Edit class blocks</strong>: pick a day,
              add a row for each class, and add any breaks.
            </li>
            <li>Add two or three blocks to the queue and press Start.</li>
            <li>
              Press <strong>?</strong> in the planner&rsquo;s header any time for the full guide: an overview, how
              everything works, and reference tables.
            </li>
          </ol>
          <p className={styles.muted}>Timecheck needs Chrome 116 or later.</p>
          <div className={styles.shotGrid}>
            <figure className={styles.shot}>
              <img
                src="shots/timecheck-2.webp"
                width="1280"
                height="800"
                loading="lazy"
                alt="A biology article on the left and Timecheck in Chrome's side panel on the right, showing the running focus block and the queue."
              />
              <figcaption>Timecheck in the side panel, next to what you&rsquo;re working on.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Privacy */}
      <section className={`${styles.section} ${styles.alt}`} id="your-data">
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>Your data</p>
          <h2 className={styles.sectionTitle}>Everything stays in your browser</h2>
          <ul className={styles.plainList}>
            <li>
              Your plan, log and settings are stored in your Chrome profile. There is no account and no server, and the
              store version makes no network requests and has no analytics.
            </li>
            <li>Uninstalling Timecheck deletes its data.</li>
            <li>
              The version from the source can also talk to the Onitry app on the same computer (at{" "}
              <code>127.0.0.1</code>). If you ask Onitry to write your weekly review, Onitry sends the week&rsquo;s
              summary (totals, task names, why you took gate passes, check-in moods) to Claude with your own API key.
              Without Onitry, nothing is sent.
            </li>
          </ul>
          <h3 className={styles.subTitle}>Permissions it asks for</h3>
          <ul className={styles.plainList}>
            <li><code>storage</code>, <code>unlimitedStorage</code>: everything is stored on your computer.</li>
            <li><code>sidePanel</code>: the planner can live in the side panel.</li>
            <li><code>alarms</code>, <code>notifications</code>, <code>idle</code>: timers, nudges, and checking you&rsquo;re at the computer.</li>
            <li><code>offscreen</code>: playing the end-of-block alarm.</li>
            <li><code>declarativeNetRequest</code> and the gated sites: sending distracting sites to the gate page.</li>
            <li>
              Optional: <code>tabs</code>, only to open the planner in every new tab, and access to other sites, only when
              you add your own sites to the gate.
            </li>
          </ul>
          <p className={styles.muted}>
            The details are in <a href="#/timecheck/privacy">Timecheck&rsquo;s privacy policy</a>.
          </p>
        </div>
      </section>

      {/* Install */}
      <section className={styles.section} id="install">
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>Install</p>
          <h2 className={styles.sectionTitle}>Get Timecheck</h2>
          <InstallSteps
            name="Timecheck"
            storeUrl={TIMECHECK_STORE_URL}
            folder={<>the <code>timecheck</code> folder inside it</>}
            extra={
              <p className={styles.muted}>
                The version from the source also has the link to the <a href="#/fullfocus">Onitry</a> Mac app (start and
                stop monitoring from your plan; see the <a href="#/docs/timecheck">docs</a>). The store version
                leaves it out.
              </p>
            }
          />
          <p className={styles.muted}>
            Found a problem or missing something? Open an issue on{" "}
            <a href={EXTENSIONS_ISSUES_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
