import { useId, useMemo, useState } from "react";
import { checksPerHour, costPerCheck, money } from "../costModel.js";
import styles from "./CostEstimator.module.css";

const DRIFT = [
  { value: 0, label: "Almost never" },
  { value: 0.1, label: "Sometimes" },
  { value: 0.2, label: "Often" },
  { value: 0.3, label: "Most of the time" },
];

const WIDTHS = [
  { value: 1280, label: "1280 px (default)" },
  { value: 800, label: "800 px" },
  { value: 512, label: "512 px" },
  { value: 320, label: "320 px" },
];

// An estimate of what your own Anthropic usage will cost. The model is in src/costModel.js (and explained in the text around this).
export default function CostEstimator() {
  const id = useId();
  const [hours, setHours] = useState(4);
  const [days, setDays] = useState(20);
  const [drift, setDrift] = useState(0.1);
  const [width, setWidth] = useState(1280);

  const checks = useMemo(() => checksPerHour(drift), [drift]);
  const perHour = checks * costPerCheck(width);
  const perDay = perHour * hours;
  const total = perDay * days;

  return (
    <form className={styles.box} onSubmit={(e) => e.preventDefault()} aria-labelledby={`${id}-title`}>
      <h4 id={`${id}-title`} className={styles.title}>Estimate your cost</h4>
      <div className={styles.grid}>
        <label className={styles.field}>
          <span>Hours monitored per day: <strong>{hours}</strong></span>
          <input type="range" min="1" max="12" step="1" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
        </label>
        <label className={styles.field}>
          <span>Days per month: <strong>{days}</strong></span>
          <input type="range" min="1" max="31" step="1" value={days} onChange={(e) => setDays(Number(e.target.value))} />
        </label>
        <label className={styles.field}>
          <span>How often you drift off task</span>
          <select value={drift} onChange={(e) => setDrift(Number(e.target.value))}>
            {DRIFT.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        <label className={styles.field}>
          <span>Screenshot size</span>
          <select value={width} onChange={(e) => setWidth(Number(e.target.value))}>
            {WIDTHS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      </div>
      <dl className={styles.results} aria-live="polite">
        <div><dt>Checks per hour</dt><dd>about {Math.round(checks)}</dd></div>
        <div><dt>Per hour</dt><dd>{money(perHour)}</dd></div>
        <div><dt>Per day</dt><dd>{money(perDay)}</dd></div>
        <div><dt>Over {days} days</dt><dd>{money(total)}</dd></div>
      </dl>
      <p className={styles.note}>
        An estimate for Haiku 4.5 at Anthropic&rsquo;s published prices, not a measurement: Onitry does not log token
        counts. Popups pause checking, so a very distracted hour is a little cheaper than shown. Time away from the keyboard costs nothing.
      </p>
    </form>
  );
}
