import { css } from "lit";

/**
 * The panel's own visual language, in two palettes.
 *
 * Home Assistant's theme variables are deliberately not used for colour: this
 * dashboard has a look of its own. What it does follow is the *choice* between
 * light and dark, which the panel reads from `hass.themes.darkMode` and puts on
 * the host as a `light` attribute. Both palettes define the same tokens, so
 * every component below can be written once.
 */
export const themeStyles = css`
  :host {
    /* dark, the design this was drawn in */
    --mk-bg: #05090f;
    --mk-surface: #0b131d;
    --mk-surface-2: #101b28;
    --mk-inset: #0d1723;
    --mk-line: #1b2b3d;
    --mk-line-soft: #152435;
    --mk-fg: #dff2f6;
    --mk-fg-2: #bcd2dc;
    --mk-dim: #98b2bf;
    --mk-accent: #2ae6dc;
    --mk-accent-deep: #1b8fd6;
    --mk-accent-wash: #0e2b30;
    --mk-magenta: #ff3ea5;
    --mk-magenta-wash: #2a0d1e;
    --mk-ok: #35d67a;
    --mk-warn: #ffb020;
    --mk-crit: #ff4d5e;
    --mk-track: #132434;
    --mk-on-accent: #04141a;
    /* Answers that have to be told apart at a glance. No colour scheme
       overrides these, so green, blue and violet stay what they say. */
    --mk-pick-red: #ff4d5e;
    --mk-pick-green: #35d67a;
    --mk-pick-blue: #4d9dff;
    --mk-pick-violet: #c084fc;
  }

  :host([light]) {
    /* The same roles on a light ground. Neon does not survive the move, so the
       accents are taken down in lightness and up in saturation until they hold
       their own against white rather than glowing on top of it. */
    --mk-bg: #eef2f6;
    --mk-surface: #ffffff;
    --mk-surface-2: #f6f9fb;
    --mk-inset: #e8eef3;
    --mk-line: #cbd8e2;
    --mk-line-soft: #dfe7ee;
    --mk-fg: #0c1a24;
    --mk-fg-2: #3a5162;
    --mk-dim: #5b7484;
    --mk-accent: #0c847e;
    --mk-accent-deep: #0f5f8c;
    --mk-accent-wash: #d9f0ee;
    --mk-magenta: #b4176e;
    --mk-magenta-wash: #fbe4f0;
    --mk-ok: #0f7a44;
    --mk-warn: #8a5804;
    --mk-crit: #b52436;
    --mk-track: #dae3ea;
    --mk-on-accent: #ffffff;
    --mk-pick-red: #b52436;
    --mk-pick-green: #0f7a44;
    --mk-pick-blue: #1457c4;
    --mk-pick-violet: #7a27c9;
  }
`;

/** Layout and typography shared by the panel and every component in it. */
export const baseStyles = css`
  :host {
    --mk-gap: 12px;
    --mk-mono: var(--mk-font, ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas,
      "Liberation Mono", monospace);
    --mk-sans: var(--mk-font, var(--paper-font-body1_-_font-family, "Roboto", system-ui,
      -apple-system, sans-serif));

    display: block;
    color: var(--mk-fg);
    font-family: var(--mk-sans);
    font-size: 15px;
    line-height: 1.55;
  }

  * {
    box-sizing: border-box;
  }

  .panel {
    background: var(--mk-surface);
    border: 1px solid var(--mk-line);
    padding: 15px 17px;
  }

  .label {
    font-family: var(--mk-mono);
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--mk-dim);
  }

  .value {
    font-family: var(--mk-mono);
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }

  .grid {
    display: grid;
    gap: var(--mk-gap);
  }
  /* Grid items default to min-width:auto and grow to fit their content, which
     silently defeats any overflow-x container inside them: the card widens
     instead of the box scrolling, and the whole page moves sideways. */
  .grid > * {
    min-width: 0;
  }

  .ok {
    color: var(--mk-ok);
  }
  .warn {
    color: var(--mk-warn);
  }
  .crit {
    color: var(--mk-crit);
  }
  .magenta {
    color: var(--mk-magenta);
  }
  .accent {
    color: var(--mk-accent);
  }

  /* Wide content scrolls inside its own box so the page never does. */
  .scroll {
    overflow-x: auto;
  }

  /* A label/value row. Used by every view, so it lives here rather than being
     redefined in each of them. */
  .kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    padding: 5.5px 0;
    border-bottom: 1px dashed var(--mk-line-soft);
  }
  .kv:last-of-type {
    border-bottom: 0;
  }
  .kv > span {
    font-family: var(--mk-mono);
    font-size: 12.5px;
    color: var(--mk-dim);
    letter-spacing: 0.03em;
  }
  .kv > b {
    font-family: var(--mk-mono);
    font-size: 14px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  /* Decoded fault texts can run to a sentence; they wrap rather than push
     the card wider than the screen. */
  .kv > b.wrap {
    white-space: normal;
    text-align: right;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .head {
    display: flex;
    align-items: baseline;
    gap: 4px 12px;
    margin-bottom: 13px;
    /* A long second label (Ukrainian runs far longer than English) moves to
       its own line instead of squeezing the first into one word per line. */
    flex-wrap: wrap;
  }
  .head .label:first-child {
    flex: 1 1 auto;
  }
  /* A card's heading stands on a band of its own, apart from what is in it. */
  .panel > .head {
    align-items: center;
    margin: -15px -17px 14px;
    padding: 10px 17px;
    background: var(--mk-surface-2);
    border-bottom: 1px solid var(--mk-line);
    box-shadow: inset 3px 0 0 var(--mk-accent);
  }
  .panel > .head > .label:first-child {
    font-size: 13.5px;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: var(--mk-fg);
  }

  .note {
    font-family: var(--mk-mono);
    font-size: 12px;
    color: var(--mk-dim);
    margin-top: 12px;
    line-height: 1.7;
  }

  table {
    border-collapse: collapse;
    width: 100%;
  }
  th,
  td {
    text-align: left;
    padding: 7px 10px;
    font-family: var(--mk-mono);
    font-size: 13px;
    border-bottom: 1px solid var(--mk-line-soft);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  th {
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--mk-dim);
    font-weight: 500;
  }
  td {
    color: var(--mk-fg);
  }
  th.n,
  td.n {
    text-align: right;
  }
  tr.flagged {
    background: var(--mk-magenta-wash);
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
      animation: none !important;
    }
  }

  .storage {
    display: inline-block;
    margin-left: 6px;
    padding: 0 4px;
    border: 1px solid var(--mk-line);
    font-family: var(--mk-mono);
    font-size: 10px;
    font-weight: 400;
    letter-spacing: 0.1em;
    line-height: 1.5;
    text-transform: none;
    color: var(--mk-dim);
    vertical-align: 1px;
  }
  .storage.eeprom {
    border-color: var(--mk-warn);
    color: var(--mk-warn);
  }
`;
