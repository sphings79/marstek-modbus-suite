import { html, css, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { customElement } from "../define";
import { MkView } from "../views/view-base";
import { baseStyles } from "../styles";
import { isConfirmExpired, type DeviceControls } from "../controls";
import type { MeterHit, PressResult } from "../types";
import "./mk-confirm";

const TYPE = "custom_fw_meter_type";
const SOURCE = "custom_fw_meter_source_type";
const TARGET = "custom_fw_meter_target";
const CHARGE = "custom_fw_charge_threshold";
const DISCHARGE = "custom_fw_discharge_threshold";
const SHELLY_IP = "custom_fw_shelly_ip";
const METER_IP = "custom_fw_meter_ip";
const CT_ID = "custom_fw_ct_id";
const SEARCH = "custom_fw_meter_search_state";
const PROGRESS = "custom_fw_meter_search_progress";
const HITS = "custom_fw_meter_search_hits";
const START = "custom_fw_meter_search_start";
const CANCEL = "custom_fw_meter_search_cancel";

/** What the meter card renders here instead of as a plain field. */
export const METER_KEYS = [
  TYPE,
  TARGET,
  CHARGE,
  DISCHARGE,
  SHELLY_IP,
  METER_IP,
  CT_ID,
  SEARCH,
  PROGRESS,
  HITS,
  START,
  CANCEL,
];

/** Meters that need HTTP, which no version of the custom firmware has. */
const UNSUPPORTED = ["p1", "ecotracker", "stormone"];

export const fieldStyles = css`
  .field {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
    margin: 12px 0;
  }
  .field input,
  .field select {
    font-family: var(--mk-mono);
    font-size: 13px;
    color: var(--mk-fg);
    background: var(--mk-inset);
    border: 1px solid var(--mk-line);
    padding: 6px 8px;
    max-width: 100%;
  }
  .field input {
    width: 16ch;
    text-align: right;
  }
  .field input:disabled,
  .field select:disabled {
    opacity: 0.4;
  }
`;

/**
 * A number or text typed in and sent on change, for ranges no slider can aim
 * at. A refused value goes back to what the entity holds.
 */
@customElement("mk-input")
export class MkInput extends MkView {
  @property({ type: String }) entity = "";
  @property({ type: String }) mode: "number" | "text" = "number";
  @property({ attribute: false }) controls!: DeviceControls;
  @property({ attribute: false }) onWrite!: (action: Promise<unknown>) => Promise<unknown>;

  static styles = [baseStyles, fieldStyles];

  render() {
    const r = this.reader;
    const key = this.entity;
    const raw = r.rawState(key)?.state;
    if (raw === undefined) return nothing;
    const value = raw === "unavailable" || raw === "unknown" ? "" : raw;
    const unit = r.unit(key);
    return html`
      <label class="field">
        <span class="label">${r.label(key)}${this.storageTag(key)}</span>
        <span>
          <input
            type=${this.mode}
            .value=${value}
            min=${this.mode === "number" ? r.attr(key, "min", 0) : nothing}
            max=${this.mode === "number" ? r.attr(key, "max", 100) : nothing}
            spellcheck="false"
            autocomplete="off"
            ?disabled=${!r.writable(key)}
            @change=${(e: Event) => this.send(e.target as HTMLInputElement, value)}
          />
          ${unit ? html`<span class="label">${unit}</span>` : nothing}
        </span>
      </label>
    `;
  }

  private send(input: HTMLInputElement, before: string) {
    let action: Promise<unknown>;
    if (this.mode === "number") {
      // An emptied field is no zero.
      if (input.value.trim() === "") {
        input.value = before;
        return;
      }
      action = this.controls.setNumber(this.entity, Number(input.value));
    } else {
      action = this.controls.setText(this.entity, input.value.trim());
    }
    this.onWrite(action).catch(() => (input.value = before));
  }
}

/** Meter type, addresses, search and peak shaving of the custom firmware. */
@customElement("mk-meter")
export class MkMeter extends MkView {
  @property({ attribute: false }) controls!: DeviceControls;
  @property({ attribute: false }) onWrite!: (action: Promise<unknown>) => Promise<unknown>;

  @state() private hits: MeterHit[] = [];
  /** The open start question, with the token that confirms it. */
  @state() private asking: { message: string; token: string } | null = null;

  /** Search state and hit count the list was last read for. */
  private readFor = "";

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: block;
      }
      p.error {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-crit);
        border: 1px solid var(--mk-crit);
        padding: 9px 12px;
        margin: 12px 0;
      }
      button {
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 8px 13px;
        color: var(--mk-accent);
        background: var(--mk-inset);
        border: 1px solid var(--mk-accent);
        cursor: pointer;
      }
      button:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: 12px 0;
      }
    `,
  ];

  protected updated(_changed: PropertyValues): void {
    const searching = this.reader.str(SEARCH);
    const count = this.reader.num(HITS) ?? 0;
    const now = searching === null ? "" : `${searching}/${count}`;
    if (now === this.readFor) return;
    this.readFor = now;
    if (!count) {
      if (this.hits.length) this.hits = [];
      return;
    }
    this.controls
      .meterHits()
      .then((hits) => (this.hits = hits))
      .catch(() => (this.hits = []));
  }

  private select(key: string) {
    const r = this.reader;
    const raw = r.rawState(key)?.state;
    if (raw === undefined) return nothing;
    const options = r.attr<string[]>(key, "options", []);
    return html`
      <label class="field">
        <span class="label">${r.label(key)}${this.storageTag(key)}</span>
        <select
          ?disabled=${!r.writable(key)}
          @change=${(e: Event) => {
            const select = e.target as HTMLSelectElement;
            this.onWrite(this.controls.selectOption(key, select.value)).catch(
              () => (select.value = raw),
            );
          }}
        >
          ${options.includes(raw) ? nothing : html`<option value=${raw} selected disabled>—</option>`}
          ${options.map(
            (value) =>
              html`<option value=${value} ?selected=${value === raw}>
                ${this.t(`customfw.opt.${value}`)}
              </option>`,
          )}
        </select>
      </label>
    `;
  }

  private input(key: string, mode: "number" | "text") {
    if (!this.reader.entityId(key)) return nothing;
    return html`<mk-input
      .entity=${key}
      .mode=${mode}
      .reader=${this.reader}
      .fmt=${this.fmt}
      .t=${this.t}
      .controls=${this.controls}
      .onWrite=${this.onWrite}
    ></mk-input>`;
  }

  private note(key: string, values?: Record<string, string | number>) {
    return html`<div class="note">${this.t(key, values)}</div>`;
  }

  /** A state the device answers with, or null where it serves no such thing. */
  private served(key: string): string | null {
    const raw = this.reader.rawState(key)?.state;
    return raw === undefined || raw === "unavailable" ? null : raw;
  }

  private meter() {
    const type = this.served(TYPE);
    const source = this.served(SOURCE);
    const set = type ?? source ?? "";
    const unsupported = [type, source].find((v) => v !== null && UNSUPPORTED.includes(v));
    return html`
      ${unsupported
        ? html`<p class="error" role="alert">
            ${this.t("customfw.meter_unsupported_set", { name: this.t(`customfw.opt.${unsupported}`) })}
          </p>`
        : nothing}
      ${type === null ? nothing : [this.select(TYPE), this.note("customfw.meter_unsupported")]}
      ${set.startsWith("shelly_") ? this.note("customfw.meter_rpc") : nothing}
      ${set === "ct_smr2" ? this.note("customfw.meter_smr2") : nothing}
    `;
  }

  private addresses() {
    const found = this.served(METER_IP);
    return html`
      ${this.served(SHELLY_IP) === null
        ? nothing
        : [this.input(SHELLY_IP, "text"), this.note("customfw.meter_ip_hint")]}
      ${found === null
        ? nothing
        : this.row(this.reader.label(METER_IP), found === "0.0.0.0" ? "—" : found)}
      ${this.served(CT_ID) === null
        ? nothing
        : [this.input(CT_ID, "text"), this.note("customfw.meter_ct_hint")]}
    `;
  }

  private search() {
    const searching = this.served(SEARCH);
    if (searching === null) return nothing;
    const running = searching === "running";
    const shelly = (this.served(TYPE) ?? "").startsWith("shelly_");
    return html`
      <div class="buttons">
        <button ?disabled=${running || !this.reader.writable(START)} @click=${() => this.start()}>
          ${this.t("customfw.search_start")}
        </button>
        ${running
          ? html`<button @click=${() => this.run(this.controls.press(CANCEL))}>
              ${this.t("customfw.search_cancel")}
            </button>`
          : nothing}
      </div>
      ${running
        ? this.row(
            this.t("customfw.search_running"),
            this.t("customfw.search_progress", {
              asked: this.reader.num(PROGRESS) ?? 0,
              hits: this.reader.num(HITS) ?? 0,
            }),
          )
        : nothing}
      ${this.hits.map(
        (hit) => html`<div class="field">
          <span class="label">${shelly || !hit.ct_id ? hit.ip : `${hit.ct_id} · ${hit.ip}`}</span>
          <button ?disabled=${running || !this.controls.isAdmin} @click=${() => this.run(this.controls.takeMeterHit(hit.number))}>
            ${this.t("customfw.search_take")}
          </button>
        </div>`,
      )}
      ${searching === "done" && !this.hits.length ? this.note("customfw.search_nothing") : nothing}
      ${this.note("customfw.search_hint")}
    `;
  }

  private peak() {
    const charge = this.reader.num(CHARGE);
    const discharge = this.reader.num(DISCHARGE);
    const target = this.served(TARGET);
    return html`
      ${target === null ? nothing : this.select(TARGET)}
      ${charge === null ? nothing : this.input(CHARGE, "number")}
      ${discharge === null ? nothing : this.input(DISCHARGE, "number")}
      ${charge === null || discharge === null ? nothing : this.note("customfw.threshold_hint")}
      ${charge !== null && discharge !== null && charge > discharge
        ? html`<p class="error">${this.t("customfw.threshold_order")}</p>`
        : nothing}
    `;
  }

  private run(action: Promise<unknown>) {
    this.onWrite(action).catch(() => undefined);
  }

  /** Asks the integration first: it answers with the warning and a token. */
  private start() {
    this.run(
      this.controls.press(START).then(async (result?: PressResult) => {
        if (result?.needs_confirm && result.token) {
          this.asking = {
            token: result.token,
            message: await this.controls.warningText(result),
          };
        }
      }),
    );
  }

  private confirm() {
    const asked = this.asking;
    this.asking = null;
    if (!asked) return;
    this.run(
      this.controls.press(START, asked.token).catch((err) => {
        if (isConfirmExpired(err)) this.start();
        else throw err;
      }),
    );
  }

  render() {
    return html`
      ${this.meter()} ${this.addresses()} ${this.search()} ${this.peak()}
      <mk-confirm
        ?open=${this.asking !== null}
        heading=${this.reader.label(START)}
        message=${this.asking?.message ?? ""}
        confirmLabel=${this.t("customfw.search_start")}
        cancelLabel=${this.t("control.cancel")}
        .onConfirm=${() => this.confirm()}
        .onCancel=${() => (this.asking = null)}
      ></mk-confirm>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "mk-input": MkInput;
    "mk-meter": MkMeter;
  }
}
