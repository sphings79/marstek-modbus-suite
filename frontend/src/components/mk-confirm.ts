import { LitElement, html, css, nothing } from "lit";
import { property, query } from "lit/decorators.js";
import { customElement } from "../define";
import { baseStyles } from "../styles";

/**
 * How long after opening a click on the backdrop is ignored.
 *
 * A double click on the button that opens the dialog puts its second click
 * wherever the backdrop now is, and without this the dialog appears and
 * vanishes again in the same gesture. Long enough to cover a double click,
 * short enough that nobody deliberately dismissing it notices.
 */
const BACKDROP_GUARD_MS = 300;

/** One of several ways to say yes, where a single one would not do. */
export interface Choice {
  label: string;
  disabled: boolean;
  tone: "green" | "blue" | "violet";
  run: () => void;
}

/**
 * A question asked before something that cannot be taken back.
 *
 * This replaced a pair of buttons that swapped places: the confirmation
 * appeared exactly where the button that opened it had been, so a double
 * click went straight through and the question was never really asked.
 *
 * A native dialog rather than a div of our own. It brings the top layer, the
 * backdrop, Escape and the focus trap with it, and none of those are worth
 * rebuilding by hand. Nothing here is a menu or a notification - it is a
 * question that has to be answered, which is what a modal dialog is for.
 */
@customElement("mk-confirm")
export class MkConfirm extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ type: String }) heading = "";
  /** What the action actually does, in a sentence or two. */
  @property({ type: String }) message = "";
  @property({ type: String }) confirmLabel = "";
  @property({ type: String }) cancelLabel = "";
  /**
   * A line under the message that changes while the dialog is open - the
   * countdown of a two-step button's confirmation window.
   */
  @property({ type: String }) note = "";
  /** Grey out the confirming answer, once the window it belonged to closed. */
  @property({ type: Boolean }) confirmDisabled = false;
  /** Confirming answers that stand in for the single one. */
  @property({ attribute: false }) choices?: Choice[];
  @property({ attribute: false }) onConfirm?: () => void;
  @property({ attribute: false }) onCancel?: () => void;

  @query("dialog") private dialog!: HTMLDialogElement;

  static styles = [
    baseStyles,
    css`
      /* No padding of its own: every pixel of the dialog itself is backdrop
         as far as the click handler is concerned, and the box inside carries
         the spacing. */
      dialog {
        padding: 0;
        border: 1px solid var(--mk-line);
        background: var(--mk-surface);
        color: var(--mk-fg);
        width: min(420px, calc(100vw - 32px));
      }
      dialog::backdrop {
        background: rgb(2 8 14 / 0.72);
      }
      .body {
        padding: 18px;
      }
      h2 {
        font-family: var(--mk-mono);
        font-size: 13.5px;
        font-weight: 600;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--mk-crit);
        margin: 0 0 10px;
      }
      p {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-fg-2);
        margin: 0 0 18px;
      }
      .buttons {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }
      /* Several answers stand below each other, all the same size. */
      .buttons.stacked {
        flex-direction: column;
      }
      button {
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 9px 15px;
        color: var(--mk-fg-2);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        cursor: pointer;
      }
      button:hover {
        border-color: var(--mk-fg-2);
        color: var(--mk-fg);
      }
      button.confirm {
        border-color: var(--mk-crit);
        color: var(--mk-crit);
      }
      button.confirm:hover {
        border-color: var(--mk-crit);
        color: var(--mk-crit);
        background: var(--mk-surface-2);
      }
      button.confirm:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      /* Where there are several answers, each has a colour of its own and
         cancel is the red one. */
      button[data-tone],
      button[data-tone]:hover {
        border-color: var(--tone);
        color: var(--tone);
      }
      button[data-tone]:hover:enabled {
        background: var(--mk-surface-2);
      }
      button[data-tone="red"] {
        --tone: var(--mk-pick-red);
      }
      button[data-tone="green"] {
        --tone: var(--mk-pick-green);
      }
      button[data-tone="blue"] {
        --tone: var(--mk-pick-blue);
      }
      button[data-tone="violet"] {
        --tone: var(--mk-pick-violet);
      }
      button[data-tone]:focus-visible {
        outline-color: var(--tone);
      }
      p.note {
        color: var(--mk-warn);
        margin-top: -8px;
      }
      button:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
    `,
  ];

  /** When the dialog last opened, for the guard above. */
  private openedAt = 0;

  protected updated(changed: Map<string, unknown>): void {
    if (!changed.has("open")) return;
    if (this.open && !this.dialog.open) {
      this.openedAt = performance.now();
      this.dialog.showModal();
    }
    if (!this.open && this.dialog.open) this.dialog.close();
  }

  disconnectedCallback(): void {
    if (this.dialog?.open) this.dialog.close();
    super.disconnectedCallback();
  }

  render() {
    return html`
      <dialog
        aria-labelledby="heading"
        @click=${this.backdrop}
        @keydown=${this.keys}
      >
        <div class="body">
          <h2 id="heading">${this.heading}</h2>
          <p>${this.message}</p>
          <slot></slot>
          ${this.note ? html`<p class="note" role="timer">${this.note}</p>` : ""}
          <div class="buttons ${this.choices ? "stacked" : ""}">
            <!-- Cancel first, so the dialog opens with the harmless answer
                 focused and Enter does nothing anyone has to undo. -->
            <button data-tone=${this.choices ? "red" : nothing} @click=${this.cancel}>${this.cancelLabel}</button>
            ${this.choices
              ? this.choices.map(
                  (c) => html`<button
                    class="confirm"
                    data-tone=${c.tone}
                    ?disabled=${c.disabled}
                    @click=${() => this.choose(c)}
                  >
                    ${c.label}
                  </button>`,
                )
              : html`<button class="confirm" ?disabled=${this.confirmDisabled} @click=${this.confirm}>
                  ${this.confirmLabel}
                </button>`}
          </div>
        </div>
      </dialog>
    `;
  }

  /**
   * Each way out says so itself, rather than the close event being read
   * afterwards to work out which one it was. The dialog fires that event as a
   * queued task, so a flag set beside it survives into the next answer - and
   * the first attempt here did exactly that, swallowing the cancellation that
   * followed a confirmation.
   */
  private confirm() {
    if (this.confirmDisabled) return;
    this.dialog.close();
    this.onConfirm?.();
  }

  private choose(choice: Choice) {
    if (choice.disabled) return;
    this.dialog.close();
    choice.run();
  }

  private cancel() {
    this.dialog.close();
    this.onCancel?.();
  }

  /**
   * Escape, closed here rather than left to the dialog's own close request.
   *
   * Cancelling the key press takes that request out of play, so there is one
   * route out and it reports once. Written this way because the request does
   * not arrive in every browser a panel ends up in - it does nothing at all
   * in the pane this was tested in - and a dialog that will not take Escape
   * is a dialog someone is stuck in.
   */
  private keys(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    this.cancel();
  }

  /** A click that lands on the dialog itself landed on the backdrop. */
  private backdrop(event: MouseEvent) {
    if (event.target !== this.dialog) return;
    if (performance.now() - this.openedAt < BACKDROP_GUARD_MS) return;
    this.cancel();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "mk-confirm": MkConfirm;
  }
}
