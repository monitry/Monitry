import styles from "../pages/Product.module.css";
import { EXTENSIONS_REPO_URL, EXTENSIONS_ZIP_URL } from "../site.js";

// The store button when the listing exists, otherwise a plain note. Used in the hero of the Inkwell and Timecheck pages.
export function StoreButton({ url, name }) {
  if (url) {
    return (
      <a className={styles.btnPrimary} href={url} target="_blank" rel="noreferrer">
        Add {name} to Chrome
      </a>
    );
  }
  return <span className={styles.badge}>Coming to the Chrome Web Store</span>;
}

// How to install an extension today: from the store if it is listed, else from the GitHub source (developer mode).
// `folder` is what to pick in Load unpacked: the extension's own folder in the unzipped repo (inkwell/ or timecheck/).
export function InstallSteps({ name, storeUrl, folder, extra }) {
  return (
    <>
      {storeUrl ? (
        <p className={styles.sectionSub}>
          Install it from the{" "}
          <a href={storeUrl} target="_blank" rel="noreferrer">
            Chrome Web Store
          </a>
          .
        </p>
      ) : (
        <p className={styles.sectionSub}>
          The Chrome Web Store listing isn&rsquo;t live yet. Until it is, you can load {name} from its source code on
          GitHub. It takes about a minute.
        </p>
      )}
      <h3 className={styles.subTitle}>{storeUrl ? "Or from the source" : "From the source"}</h3>
      <ol className={styles.plainList}>
        <li>
          Download the code:{" "}
          <a href={EXTENSIONS_ZIP_URL} target="_blank" rel="noreferrer">
            the ZIP from GitHub
          </a>{" "}
          (or clone{" "}
          <a href={EXTENSIONS_REPO_URL} target="_blank" rel="noreferrer">
            the repository
          </a>
          ), and unzip it.
        </li>
        <li>
          Open <code>chrome://extensions</code> and turn on <strong>Developer mode</strong> (top right).
        </li>
        <li>
          Press <strong>Load unpacked</strong> and choose {folder}.
        </li>
        <li>Pin {name} from the puzzle-piece menu so its button stays in the toolbar.</li>
      </ol>
      {extra}
      <p className={styles.muted}>
        A copy loaded this way doesn&rsquo;t update itself. To update, put the new files in the same folder and press
        the extension&rsquo;s reload button on <code>chrome://extensions</code>; your data stays. Removing the
        extension, or loading a copy from a different folder, can leave you with an empty one, so make a backup first.
      </p>
    </>
  );
}
