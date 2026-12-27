import { LitElement, html, css } from "lit";
import { property, query, state } from "lit/decorators.js";
import { customElement } from "../define";
import { baseStyles } from "../styles";

/** Distance kept from the edges of the window, and from the badge. */
const EDGE = 8;
const GAP = 6;

/**
 * A badge that explains itself.
 *
 * A `title` attribute never shows on a touch screen. This opens on mouseover,
 * stays once clicked or tapped, and closes on a second click, a click anywhere
 * else or Escape. The click stops here: a badge sits inside captions and rows
 * that must not act because somebody asked what it means.
 */
@customElement("mk-hint")
export class MkHint extends LitElement {
  @property({ type: String }) kind = "";
  @property({ type: String }) text = "";

  @state() private open = false;
  /** Opened by a click: the mouse leaving no longer closes it. */
  private pinned = false;
  private frame = 0;

  @query("button") private badge!: HTMLButtonElement;
  @query(".tip") private tip!: HTMLElement;

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
        font-size: inherit;
      }
      button.storage {
        position: relative;
        background: none;
        cursor: help;
        -webkit-tap-highlight-color: transparent;
      }
      /* A finger needs more than the badge itself to aim at. */
      button.storage::after {
        content: "";
        position: absolute;
        inset: -9px -6px;
      }
      button.storage:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
      .tip {
        position: fixed;
        inset: auto;
        margin: 0;
        width: max-content;
        max-width: min(280px, calc(100vw - 16px));
        padding: 9px 12px;
        background: var(--mk-surface-2);
        border: 1px solid var(--mk-fg-2);
        color: var(--mk-fg);
        font-family: var(--mk-mono);
        font-size: 12.5px;
        font-weight: 400;
        letter-spacing: normal;
        line-height: 1.6;
        text-transform: none;
        text-align: left;
        white-space: normal;
        z-index: 10;
      }
      .tip[hidden] {
        display: none;
      }
    `,
  ];

  render() {
    return html`
      <button
        type="button"
        class="storage ${this.kind}"
        aria-expanded=${this.open}
        aria-describedby="tip"
        @click=${this.toggle}
        @pointerenter=${this.enter}
        @pointerleave=${this.leave}
        @blur=${this.close}
      >
        ${this.kind.toUpperCase()}
      </button>
      <span class="tip" id="tip" role="tooltip" popover="manual" ?hidden=${!this.open}
        >${this.text}</span
      >
    `;
  }

  protected updated(changed: Map<string, unknown>): void {
    if (!changed.has("open")) return;
    if (this.open) {
      // The top layer, so no card or scrolling table can cut the text off.
      this.tip.showPopover?.();
      document.addEventListener("pointerdown", this.outside, true);
      document.addEventListener("keydown", this.escape, true);
      this.follow();
    } else {
      if (changed.get("open")) this.tip.hidePopover?.();
      this.detach();
    }
  }

  disconnectedCallback(): void {
    this.close();
    this.detach();
    super.disconnectedCallback();
  }

  private detach(): void {
    cancelAnimationFrame(this.frame);
    document.removeEventListener("pointerdown", this.outside, true);
    document.removeEventListener("keydown", this.escape, true);
  }

  /**
   * Keep the text at its badge while the page scrolls or redraws. Scroll events
   * do not leave a shadow root, so there is nothing to listen for.
   */
  private follow = (): void => {
    this.place();
    this.frame = requestAnimationFrame(this.follow);
  };

  private place(): void {
    const tip = this.tip;
    tip.style.left = "0px";
    tip.style.top = "0px";
    // Where 0/0 lands and how large a pixel is there: the panel may be zoomed.
    const origin = tip.getBoundingClientRect();
    const scale = origin.width / tip.offsetWidth || 1;
    const badge = this.badge.getBoundingClientRect();
    const right = document.documentElement.clientWidth - EDGE - origin.width;
    const x = Math.max(EDGE, Math.min(badge.left + badge.width / 2 - origin.width / 2, right));
    let y = badge.bottom + GAP;
    if (y + origin.height > window.innerHeight - EDGE) y = badge.top - GAP - origin.height;
    tip.style.left = `${(x - origin.left) / scale}px`;
    tip.style.top = `${(y - origin.top) / scale}px`;
  }

  private toggle = (event: Event): void => {
    event.preventDefault();
    event.stopPropagation();
    if (this.pinned) {
      this.close();
      return;
    }
    this.pinned = true;
    this.open = true;
  };

  private enter = (event: PointerEvent): void => {
    if (event.pointerType === "mouse") this.open = true;
  };

  private leave = (event: PointerEvent): void => {
    if (event.pointerType === "mouse" && !this.pinned) this.close();
  };

  private close = (): void => {
    this.pinned = false;
    this.open = false;
  };

  private outside = (event: Event): void => {
    if (!event.composedPath().includes(this)) this.close();
  };

  private escape = (event: KeyboardEvent): void => {
    if (event.key === "Escape") this.close();
  };
}

declare global {
  interface HTMLElementTagNameMap {
    "mk-hint": MkHint;
  }
}
