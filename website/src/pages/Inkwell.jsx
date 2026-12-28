import styles from "./Product.module.css";
import { StoreButton, InstallSteps } from "../components/ExtensionInstall.jsx";
import { EXTENSIONS_ISSUES_URL, INKWELL_STORE_URL } from "../site.js";

// Inkwell, the notes-and-calculator Chrome extension. Every claim here comes from the extension's code and its built-in guide
// (guide.html, whose calculator examples are checked by tests/guide.test.js in the extensions repo). See docs/WEBSITE_BRIEF.md.

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

const FEATURES = [
  {
    title: "Notes",
    body: "Headings, lists, checklists, quotes, code, links and images. Markdown shortcuts as you type (#, -, [], >). Export a note as Markdown.",
  },
  {
    title: "Drawings and stickies",
    body: "An infinite canvas with pen, highlighter, shapes, arrows, text and images, on plain, dotted, grid or lined paper. Stickies are small sketches to drop into notes.",
  },
  {
    title: "A graphing calculator",
    body: "Math that looks like math, next to a live graph: functions, equations, calculus, statistics, matrices and more.",
  },
  {
    title: "Clips and page drawings",
    body: "Save selected text from any site as a quote with a link back. Draw right on top of a web page; it's there again the next time you draw on that page.",
  },
  {
    title: "Periodic table",
    body: "A floating periodic table with element data and isotopes. Values copy straight into calculator rows.",
  },
  {
    title: "Side panel or full tab",
    body: "It opens beside the page you're reading, or in a full tab for more room. Both stay in sync.",
  },
];

// Calculator topics, each with rows you can type. All of them are in the built-in guide with an "Open in a calculator" button.
const CALC = [
  ["Graphs", <>
    <code>y = sin(x)</code>, <code>x^2 + y^2 = 9</code>, <code>y &gt; x^2</code> (shaded), polar <code>r = 1 + cos(θ)</code>,
    parametric <code>(cos(t), sin(t))</code>, piecewise <code>y = {"{x < 0: -x, x^2}"}</code>. Gray dots mark zeros,
    intersections, maxima and minima. <code>a = 3</code> makes a slider you can play.
  </>],
  ["Tables and fits", <>
    Type or paste a table, or drop a CSV. <code>y1 ~ m x1 + b</code> fits a line with r² and uncertainties; any model
    works, like <code>y1 ~ a e^(k x1)</code>. <code>histogram(L)</code> and <code>boxplot(L)</code> draw a list.
  </>],
  ["Calculus", <>
    <code>d/dx x^3</code>, <code>int(x^2, x, 0, 1)</code>, integrals to ∞, <code>lim(sin(x)/x, x, 0)</code>,
    <code>sum(1/n^2, n, 1, inf)</code>, Taylor polynomials, and Riemann sums with their rectangles drawn.
  </>],
  ["Solving", <>
    <code>x^2 - 3x = 4</code> lists x = −1 and x = 4 under the row. <code>x^2 &lt; 4</code> gives −2 &lt; x &lt; 2.
    <code>solve(2x + y = 5, x - y = 1)</code> solves systems. Exact values show beside decimals: sin(60°) = √3/2.
  </>],
  ["Differential equations", <>
    <code>dy/dx = x - y</code> draws a slope field, and <code>y(0) = 1</code> under it draws the solution. Second-order
    equations like <code>yequations like <code>y&apos;&apos; = -y</code> and Euler&rsquo;s method work too.apos;equations like <code>y&apos;&apos; = -y</code> and Euler&rsquo;s method work too.apos; = -0.5yequations like <code>y&apos;&apos; = -y</code> and Euler&rsquo;s method work too.apos; - 4y</code> (a damped spring) and Euler&rsquo;s method work too.
  </>],
  ["Complex numbers and matrices", <>
    <code>(1 + 2i)(3 - i)</code>, <code>e^(i pi)</code>, polar form. <code>det(A)</code>, <code>inv(A)</code>,
    <code>rref(A)</code>, <code>eig(A)</code>, and vectors with <code>dot</code> and <code>cross</code>.
  </>],
  ["Statistics", <>
    The TI-84 names work: <code>normalcdf</code>, <code>invNorm</code>, <code>binompdf</code>, <code>tcdf</code>, and
    tests and intervals like <code>ttest</code>, <code>tinterval</code>, <code>chisqtest</code> and <code>anova</code>.
  </>],
  ["Chemistry", <>
    <code>mass(Fe)</code>, <code>EN(O)</code>, <code>halflife(C-14)</code>, and <code>molar(H2SO4)</code> for a
    formula&rsquo;s molar mass.
  </>],
];

const SHORTCUTS = [
  [["Alt", "Shift", "N"], "Open Inkwell"],
  [["Alt", "Shift", "D"], "Draw on the current page"],
  [["Ctrl", "Alt", "N"], "New note (D for a new drawing)"],
  [["Ctrl", "Alt", "C"], "Quick calc: a calculator that isn't saved unless you save it"],
  [["Ctrl", "\\"], "Show or hide the notes list"],
];

const Keys = ({ keys }) => keys.map((k, i) => <span key={k}>{i > 0 && " + "}<kbd>{k}</kbd></span>);

export default function Inkwell() {
  return (
    <main className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.badges}>
          <span className={styles.badge}>Chrome extension</span>
          <span className={styles.badge}>Free &middot; no account &middot; stays on your computer</span>
        </div>
        <h1>Inkwell</h1>
        <p className={styles.lead}>
          A notebook in Chrome&rsquo;s side panel: notes, drawings and a graphing calculator, right next to whatever
          you&rsquo;re reading. Clip from any site, or draw on top of the page itself.
        </p>
        <div className={styles.cta}>
          <StoreButton url={INKWELL_STORE_URL} name="Inkwell" />
          <button type="button" className={styles.btnOutline} onClick={() => scrollToId("install")}>
            How to install
          </button>
        </div>
      </section>

      <section className={styles.section} style={{ paddingTop: 0 }}>
        <div className={styles.wide}>
          <figure className={styles.shot}>
            <img
              src="shots/inkwell-1.webp"
              width="1280"
              height="800"
              alt="A Chrome window with a calculus homework page on the left and Inkwell in the side panel on the right: a graph of f(x) = sin(x) + x/2 with midpoint-sum rectangles, and rows that solve f′(x) = 0 on [0, 2π] (x = 2π/3 and 4π/3) and work out the midpoint sum."
            />
            <figcaption>The graphing calculator in Chrome&rsquo;s side panel, next to the homework. No second tab.</figcaption>
          </figure>
        </div>
      </section>

      {/* What it does */}
      <section className={`${styles.section} ${styles.alt}`}>
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>What it does</p>
          <h2 className={styles.sectionTitle}>Notes, drawings and math in one place</h2>
          <ul className={styles.features}>
            {FEATURES.map((f) => (
              <li key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Calculator */}
      <section className={styles.section} id="calculator">
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>The calculator</p>
          <h2 className={styles.sectionTitle}>Type it the way it looks</h2>
          <p className={styles.sectionSub}>
            A calculator note is a list of rows next to a graph. Each row is worked out as you type, and anything with x
            is drawn. <code>/</code> makes a fraction, <code>^</code> a power, <code>sqrt</code> a root, and{" "}
            <code>x1</code> becomes x₁. Click an answer to copy it. The <strong>?</strong> button lists examples to add.
          </p>
          <ul className={styles.plainList}>
            {CALC.map(([title, body]) => (
              <li key={title}>
                <strong>{title}:</strong> {body}
              </li>
            ))}
          </ul>
          <p className={styles.sectionSub}>
            The graph works from the keyboard too. Tab to it, use the arrows to trace a curve and Page Up / Page Down to
            jump between its points; a screen reader reads each step. <kbd>T</kbd> turns on tones whose pitch follows the
            curve.
          </p>
          <div className={styles.shotGrid}>
            <figure className={styles.shot}>
              <img
                src="shots/inkwell-3.webp"
                width="1280"
                height="800"
                loading="lazy"
                alt="A statistics practice page next to Inkwell in the side panel: the normal curve with the area between −1.96 and 1.96 shaded, a list of seven weights and a t-test showing t, degrees of freedom and p-values."
              />
              <figcaption>Statistics beside the problem set: a t-test and a shaded normal curve.</figcaption>
            </figure>
            <figure className={styles.shot}>
              <img
                src="shots/inkwell-2.webp"
                width="1280"
                height="800"
                loading="lazy"
                alt="A pendulum lab page next to Inkwell in the side panel: a table of lengths and periods plotted as points, a fitted curve y₁ ~ a x₁^b with a ≈ 2.009 and b ≈ 0.500, and g = 4π²/a² ≈ 9.78."
              />
              <figcaption>Lab data in a table, a curve fitted to it, and g worked out from the fit.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* On the page */}
      <section className={`${styles.section} ${styles.alt}`}>
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>On the web</p>
          <h2 className={styles.sectionTitle}>Clip it, or draw on it</h2>
          <ul className={styles.plainList}>
            <li>
              <strong>Clip:</strong> select text on a page, right-click and choose <em>Save selection to Inkwell</em>.
              It becomes a quote with a link back to the page. <em>Save link</em> and <em>Save this page</em> keep links.
            </li>
            <li>
              <strong>Draw on any page:</strong> press <Keys keys={["Alt", "Shift", "D"]} /> or right-click and choose{" "}
              <em>Draw on this page</em>. Your drawing stays in place as the page scrolls, and comes back the next time you
              draw on that page. The 📷 button keeps a picture of the page with your drawing as a new drawing note.
            </li>
            <li>
              <strong>Notes for the site you&rsquo;re on:</strong> turn it on in the side panel and it shows your clips and
              drawings from the current site. Chrome asks for the &ldquo;tabs&rdquo; permission first, so Inkwell can see
              which page you&rsquo;re on.
            </li>
            <li>
              Chrome doesn&rsquo;t let extensions draw on its own pages (<code>chrome://</code>, the Web Store) or in
              its PDF viewer.
            </li>
          </ul>
          <div className={styles.shotGrid}>
            <figure className={styles.shot}>
              <img
                src="shots/inkwell-4.webp"
                width="1280"
                height="800"
                loading="lazy"
                alt="A biology article with a sentence selected and Chrome's right-click menu open on Inkwell's submenu (Save selection to Inkwell, Draw on this page). The side panel shows a note on photosynthesis with an earlier clip and a link back to the article."
              />
              <figcaption>Notes next to an article. Right-click a sentence to save it as a quote with its link.</figcaption>
            </figure>
            <figure className={styles.shot}>
              <img
                src="shots/inkwell-5.webp"
                width="1280"
                height="800"
                loading="lazy"
                alt="A history article with Inkwell's drawing tools over it: four words highlighted, a date circled, a sentence underlined, a word boxed, and notes in the margin with arrows. Inkwell's drawing toolbar is at the bottom and an essay note is open in the side panel."
              />
              <figcaption>Drawing right on a web page. It&rsquo;s still there the next time you open the page.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Getting started */}
      <section className={styles.section} id="guide">
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>Getting started</p>
          <h2 className={styles.sectionTitle}>The basics</h2>
          <ul className={styles.plainList}>
            <li>
              Click the Inkwell button in the toolbar, or press <Keys keys={["Alt", "Shift", "N"]} />, to open the side
              panel. <strong>⋯ → Open in a full tab</strong> gives you more room.
            </li>
            <li>
              <strong>New ▾</strong> makes a note, drawing, sticky or calculator, or opens Quick calc or the periodic
              table.
            </li>
            <li>Right-click almost anything for its menu: a note in the list, a shape, an image.</li>
            <li>
              The full guide is built in: <strong>⋯ → Guide</strong>. Every calculator example in it opens in a new
              calculator note with one click.
            </li>
          </ul>
          <h3 className={styles.subTitle}>Keyboard shortcuts</h3>
          <ul className={styles.plainList}>
            {SHORTCUTS.map(([keys, what]) => (
              <li key={what}>
                <Keys keys={keys} />: {what}
              </li>
            ))}
          </ul>
          <p className={styles.muted}>
            Change the first two at <code>chrome://extensions/shortcuts</code>.
          </p>
        </div>
      </section>

      {/* Timecheck */}
      <section className={`${styles.section} ${styles.alt}`}>
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>Works with Timecheck</p>
          <h2 className={styles.sectionTitle}>Plan the work, keep the notes</h2>
          <p className={styles.sectionSub}>
            <a href="#/timecheck">Timecheck</a> is a free planner and focus timer from the same place. With both
            installed, Timecheck asks you to approve Inkwell once. After that, a note&rsquo;s ⋯ menu has{" "}
            <em>Add to Timecheck queue</em>, a linked note shows the time you&rsquo;ve spent on it with a button to start
            a block, and your reflections after each block collect in one &ldquo;Timecheck journal&rdquo; note. Without
            Timecheck, nothing changes.
          </p>
        </div>
      </section>

      {/* Privacy */}
      <section className={styles.section} id="your-data">
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>Your data</p>
          <h2 className={styles.sectionTitle}>Everything stays in your browser</h2>
          <ul className={styles.plainList}>
            <li>
              Notes live in your Chrome profile (<code>chrome.storage.local</code>). There is no account and no server,
              Inkwell makes no network requests, and it has no analytics.
            </li>
            <li>
              Notes aren&rsquo;t synced between computers, and <strong>uninstalling Inkwell deletes them</strong>. Use{" "}
              <strong>⋯ → Back up all notes</strong> now and then; <em>Restore from backup…</em> brings them back.
            </li>
            <li>
              It reads a page only when you ask it to: a clip, a drawing on the page, or &ldquo;notes for the site
              you&rsquo;re on&rdquo;.
            </li>
          </ul>
          <h3 className={styles.subTitle}>Permissions it asks for</h3>
          <ul className={styles.plainList}>
            <li><code>storage</code>, <code>unlimitedStorage</code>: keep your notes, drawings and images on your computer.</li>
            <li><code>sidePanel</code>: open in Chrome&rsquo;s side panel.</li>
            <li><code>contextMenus</code>: the right-click <em>Save to Inkwell</em> and <em>Draw on this page</em> items.</li>
            <li><code>activeTab</code>, <code>scripting</code>: clip from, or draw on, the page you&rsquo;re on, when you ask.</li>
            <li>
              Optional, asked for only when you turn the feature on: <code>tabs</code> for notes for the site you&rsquo;re
              on, and access to sites for drawing from the side panel.
            </li>
          </ul>
          <p className={styles.muted}>
            The details are in <a href="#/inkwell/privacy">Inkwell&rsquo;s privacy policy</a>.
          </p>
        </div>
      </section>

      {/* Install */}
      <section className={`${styles.section} ${styles.alt}`} id="install">
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>Install</p>
          <h2 className={styles.sectionTitle}>Get Inkwell</h2>
          <InstallSteps name="Inkwell" storeUrl={INKWELL_STORE_URL} folder={<>the <code>inkwell</code> folder inside it</>} />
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
