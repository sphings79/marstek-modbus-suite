import { html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { customElement } from "../define";
import { MkView } from "../views/view-base";
import { baseStyles } from "../styles";
import "./mk-confirm";
import type { Choice } from "./mk-confirm";
import { cellDeltaFlag } from "../thresholds";
import type { DeviceControls } from "../controls";
import type { DeviceReader } from "../entities";
import type { Formatter } from "../format";
import type { Translate } from "../views/view-base";
import "./mk-slider";
import "./mk-segment";
import "./mk-toggle";
import { METER_KEYS } from "./mk-meter";

const FLAGS = [
  "custom_fw_surplus_active",
  "custom_fw_eps_reserve_enabled",
  "custom_fw_eps_reserve_active",
  "custom_fw_meter_data_valid",
  "custom_fw_meter_data_fresh",
  "custom_fw_balancing_active",
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => `custom_fw_balancing_pack_${n}`),
];
const NUMBERS = [
  "custom_fw_external_charge_power",
  "custom_fw_min_soc",
  "custom_fw_discharge_release_offset",
  "custom_fw_pv_power_limit",
  "custom_fw_power_offset",
  "custom_fw_control_ratio",
  "custom_fw_calibration_power",
  "custom_fw_calibration_hold_power",
  "custom_fw_led_brightness",
  "custom_fw_charge_limit",
  "custom_fw_charge_limit_offset",
];
/** Settings only some builds serve: shown once the device answers for them. */
const BUILD_GATED = [
  "custom_fw_calibration_hold_power",
  "custom_fw_charge_limit",
  "custom_fw_charge_limit_offset",
  "custom_fw_external_charge",
  "custom_fw_external_charge_power",
  "custom_fw_calibration_packs",
  "custom_fw_low_balancing",
  "custom_fw_intermediate_stage",
];
/** 0 is off, anything else starts here. */
const ZERO_OR_MIN: Record<string, number> = { custom_fw_calibration_hold_power: 50 };
/** Numbers whose 0 is not a figure: the text shown instead. */
const ZERO_TEXT: Record<string, string> = {
  custom_fw_calibration_hold_power: "customfw.firmware_default",
};
/** Fault words whose bits have no names: zero still means there is nothing. */
const ZERO_IS_NONE = new Set([
  "custom_fw_controller_error_1",
  "custom_fw_controller_error_2",
  "custom_fw_mppt_error",
  "custom_fw_mppt_warning",
]);

/** The two figures a pack has since its last full charge, shown in one row. */
const SINCE_FULL = /^custom_fw_pack_(\d)_(days|cycles)_since_full$/;
const SELECTS = [
  "custom_fw_surplus_mode",
  "custom_fw_device_class",
  "custom_fw_ct_profile",
  "custom_fw_parallel_mode",
];
const SWITCHES = [
  "custom_fw_led",
  "custom_fw_ble_advertising",
  "custom_fw_low_balancing",
  "custom_fw_intermediate_stage",
];
/** What a switch does, where its name does not say enough. */
const SWITCH_HINTS: Record<string, string> = {
  custom_fw_low_balancing: "customfw.low_balancing_hint",
  custom_fw_intermediate_stage: "customfw.intermediate_stage_hint",
};
/** A switch entity, but a run one starts: a button says that better. */
const EXTERNAL = "custom_fw_external_charge";
/** Switching these on is asked for first: the text of the question. */
const ASK_BEFORE_ON: Record<string, string> = {
  custom_fw_calibration: "customfw.calibration_ask",
  custom_fw_external_charge: "customfw.external_ask",
};
/** The same for switching off. */
const ASK_BEFORE_OFF: Record<string, string> = {
  custom_fw_external_charge: "customfw.external_ask_off",
};
const CALIBRATION = "custom_fw_calibration";
/** The packs a calibration charge takes, bit 0 = pack 1, 0 = all. */
const PACKS = "custom_fw_calibration_packs";
/** A calibration charge is recommended for a pack from either of these on. */
const RECOMMEND_DAYS = 30;
const RECOMMEND_DELTA_MV = 100;
const CODES = [
  "custom_fw_error_mask",
  "custom_fw_warning_mask",
  "custom_fw_controller_error_1",
  "custom_fw_controller_error_2",
  "custom_fw_pack_1_error_1",
  "custom_fw_pack_1_error_2",
  "custom_fw_mppt_error",
  "custom_fw_mppt_warning",
];

/** A card of custom firmware entities: its heading and what stands in it. */
export interface FwCard {
  title: string;
  keys: string[];
}

/** Whether the battery still has an entity behind this key. */
const present = (reader: DeviceReader, key: string) =>
  reader.entityId(key) !== undefined && !reader.isOrphan(key);

/**
 * Whether a key puts anything into a card. What only some builds or packs serve
 * has an entity on every custom firmware, unavailable where it is not served.
 */
const shows = (reader: DeviceReader, key: string) => {
  if (!present(reader, key)) return false;
  const gated =
    BUILD_GATED.includes(key) ||
    METER_KEYS.includes(key) ||
    SINCE_FULL.test(key) ||
    key.startsWith("custom_fw_balancing_");
  return !gated || reader.rawState(key)?.state !== "unavailable";
};

interface FwHost {
  reader: DeviceReader;
  fmt: Formatter;
  t: Translate;
  controls: DeviceControls;
}

/** The grid around the cards a tab adds for the custom firmware. */
export const fwStyles = css`
  /* Columns rather than a grid: the cards differ a lot in height, and a grid
     row would leave a hole under the shorter one. */
  .fw-cards {
    display: block;
    columns: 2;
    column-gap: var(--mk-gap);
    margin-top: var(--mk-gap);
  }
  .fw-cards > * {
    break-inside: avoid;
    margin-bottom: var(--mk-gap);
  }
  .fw-cards > :only-child {
    column-span: all;
  }
  @media (max-width: 1100px) {
    .fw-cards {
      columns: 1;
    }
  }
`;

/**
 * The custom firmware cards of one tab. A card without a single entity is left
 * out, so a battery on the original firmware shows nothing of this at all.
 */
export function fwCards(host: FwHost, cards: FwCard[]) {
  const visible = cards.filter((c) => c.keys.some((key) => shows(host.reader, key)));
  if (!visible.length) return nothing;
  return html`
    <div class="grid fw-cards">
      ${visible.map(
        (c) => html`<mk-fw-card
          .card=${c}
          .reader=${host.reader}
          .fmt=${host.fmt}
          .t=${host.t}
          .controls=${host.controls}
        ></mk-fw-card>`,
      )}
    </div>
  `;
}

@customElement("mk-fw-card")
export class MkFwCard extends MkView {
  @property({ attribute: false }) card!: FwCard;
  @property({ attribute: false }) controls!: DeviceControls;

  /** Why the last write was refused; empty once one goes through. */
  @state() private error = "";
  /** The switch whose question is open, and where it is to go. */
  @state() private asking: { key: string; on: boolean } | null = null;
  /** Packs unticked in the open calibration question. */
  @state() private skipped = new Set<number>();

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }
      /* A refused write, set apart from the hints around it. */
      p.error {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-crit);
        border: 1px solid var(--mk-crit);
        padding: 9px 12px;
        margin: 12px 0 0;
      }
      .badge {
        font-family: var(--mk-mono);
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        white-space: nowrap;
        padding: 2px 7px;
        border: 1px solid var(--mk-accent);
        color: var(--mk-accent);
      }
      button.action {
        display: block;
        margin: 14px 0 10px;
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 9px 15px;
        color: var(--mk-accent);
        background: var(--mk-inset);
        border: 1px solid var(--mk-accent);
        cursor: pointer;
      }
      button.action:disabled {
        opacity: 0.4;
        cursor: default;
      }
      button.action:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
      .packs {
        font-family: var(--mk-mono);
        font-size: 13.5px;
        margin: 0 0 14px;
      }
      /* One template for the heading and every pack, so the figures line up. */
      .packs label,
      .packs .cols {
        display: grid;
        grid-template-columns: 13px minmax(6ch, 1fr) 5ch 5ch 5ch 4ch;
        column-gap: 9px;
        align-items: center;
        padding: 3px 6px;
        border: 1px solid transparent;
      }
      .packs label {
        cursor: pointer;
        margin-bottom: 2px;
      }
      .packs label.recommended {
        border-color: var(--mk-pick-blue);
      }
      .packs .cols {
        font-size: 11px;
        color: var(--mk-fg-2);
        grid-template-columns: 13px minmax(6ch, 1fr) 6.3ch 6.3ch 6.3ch 5.1ch;
        column-gap: 9px;
      }
      .packs span:nth-of-type(n + 2) {
        text-align: right;
        white-space: nowrap;
      }
      .packs .skipped {
        grid-column: 2 / -1;
        text-align: left;
      }
      .packs .warn {
        color: var(--mk-warn);
      }
      .packs .crit {
        color: var(--mk-crit);
      }
      .packs label.full {
        opacity: 0.55;
        cursor: default;
      }
      .packs input {
        accent-color: var(--mk-pick-green);
        margin: 0;
      }
    `,
  ];

  /** The panel's text for an option value, or the value itself. */
  private option(value: string): string {
    const key = `customfw.opt.${value}`;
    const text = this.t(key);
    return text === key ? value : text;
  }

  private async write(action: Promise<unknown>): Promise<unknown> {
    try {
      const result = await action;
      this.error = "";
      return result;
    } catch (err) {
      this.error = await this.controls.errorText(err);
      throw err;
    }
  }

  private reading(key: string) {
    const r = this.reader;
    if (!r.entityId(key)) return nothing;
    const raw = r.str(key);
    if (raw === null) return nothing;
    const flags = this.flags(key);
    if (flags) return flags;
    // A state name such as "target_soc" has a text of its own; numbers do not.
    if (Number.isNaN(Number(raw)) && this.option(raw) !== raw) {
      return this.row(r.label(key), this.option(raw));
    }
    return this.kv(key, 0, { raw: r.unit(key) === "" });
  }

  private flag(key: string) {
    const r = this.reader;
    const raw = r.entityId(key) ? r.str(key) : null;
    if (raw === null) return nothing;
    // A pack the stack does not have, or a control firmware without the
    // balancing register, leaves the sensor unavailable: show no answer rather
    // than a "No" it did not give.
    if (key.startsWith("custom_fw_balancing_") && raw !== "on" && raw !== "off") return nothing;
    return this.row(r.label(key), this.t(raw === "on" ? "customfw.yes" : "customfw.no"));
  }

  private slider(key: string) {
    const r = this.reader;
    if (!r.entityId(key)) return nothing;
    if (BUILD_GATED.includes(key) && r.num(key) === null) return nothing;
    return html`
      <mk-slider
        label=${r.label(key)}
        .tag=${this.storageTag(key)}
        .value=${r.num(key)}
        .min=${r.attr(key, "min", 0)}
        .max=${r.attr(key, "max", 100)}
        .step=${r.attr(key, "step", 1)}
        unit=${r.unit(key)}
        .zeroOrMin=${ZERO_OR_MIN[key] ?? 0}
        offText=${ZERO_TEXT[key] ? this.t(ZERO_TEXT[key]) : ""}
        ?disabled=${!r.writable(key)}
        .formatNumber=${(v: number | null) => this.fmt.num(v, 0)}
        .onCommit=${(value: number) => this.write(this.controls.setNumber(key, value))}
      ></mk-slider>
    `;
  }

  private input(key: string) {
    return html`<mk-input
      .entity=${key}
      .reader=${this.reader}
      .fmt=${this.fmt}
      .t=${this.t}
      .controls=${this.controls}
      .onWrite=${(action: Promise<unknown>) => this.write(action)}
    ></mk-input>`;
  }

  private meter() {
    if (this.card.title !== "customfw.meter") return nothing;
    return html`<mk-meter
      .reader=${this.reader}
      .fmt=${this.fmt}
      .t=${this.t}
      .controls=${this.controls}
      .onWrite=${(action: Promise<unknown>) => this.write(action)}
    ></mk-meter>`;
  }

  private segment(key: string) {
    const r = this.reader;
    if (!r.entityId(key)) return nothing;
    return html`
      <mk-segment
        label=${r.label(key)}
        .tag=${this.storageTag(key)}
        .value=${r.rawState(key)?.state ?? null}
        .options=${r.attr<string[]>(key, "options", []).map((value) => ({
          value,
          label: this.option(value),
        }))}
        ?disabled=${!r.writable(key)}
        .onSelect=${(option: string) => {
          this.write(this.controls.selectOption(key, option)).catch(() => undefined);
        }}
      ></mk-segment>
    `;
  }

  private toggle(key: string) {
    const r = this.reader;
    if (!r.entityId(key)) return nothing;
    const raw = r.rawState(key);
    return html`
      <mk-toggle
        label=${r.label(key)}
        .tag=${this.storageTag(key)}
        ?disabled=${r.locked(key)}
        .checked=${raw && raw.state !== "unavailable" ? raw.state === "on" : null}
        .onToggle=${(on: boolean) => {
          this.write(this.controls.setSwitch(key, on)).catch(() => undefined);
        }}
      ></mk-toggle>
      ${SWITCH_HINTS[key] && raw?.state !== "unavailable"
        ? html`<div class="note">${this.t(SWITCH_HINTS[key])}</div>`
        : nothing}
    `;
  }

  /** Start while nothing runs, stop while a calibration charge does. */
  private calibrationButton(key: string) {
    const r = this.reader;
    const state = r.rawState(key)?.state;
    if (state === undefined) return nothing;
    const running = state === "on";
    // Since 9026 the charge source rules a calibration start out.
    const blocked =
      !running &&
      r.num("custom_fw_external_charge_power") !== null &&
      r.rawState(EXTERNAL)?.state === "on";
    return html`
      <button
        class="action"
        ?disabled=${(state !== "on" && state !== "off") || blocked}
        @click=${() => {
          this.switchTo(key, !running);
        }}
      >
        ${this.t(running ? "customfw.calibration_stop" : "customfw.calibration_start")}
      </button>
      ${blocked ? html`<div class="note">${this.t("customfw.calibration_blocked")}</div>` : nothing}
    `;
  }

  /** Waits for the answer where there is a question for this direction. */
  private switchTo(key: string, on: boolean) {
    this.skipped = new Set();
    if ((on ? ASK_BEFORE_ON : ASK_BEFORE_OFF)[key]) {
      this.asking = { key, on };
      return;
    }
    this.write(this.controls.setSwitch(key, on)).catch(() => undefined);
  }

  /** The packs to choose from; none where the firmware takes no selection. */
  private choosablePacks(): number[] {
    return this.reader.num(PACKS) === null ? [] : this.packs;
  }

  /** A full pack is skipped by the firmware, so there is nothing to choose. */
  private isFull(pack: number): boolean {
    return (this.reader.packNum(pack, "soc") ?? 0) >= 100;
  }

  private chosenPacks(): number[] {
    return this.choosablePacks().filter((n) => !this.isFull(n) && !this.skipped.has(n));
  }

  /** Long since its last full charge, or its cells far apart. */
  private isRecommended(pack: number): boolean {
    if (this.isFull(pack)) return false;
    const days = this.reader.num(`custom_fw_pack_${pack}_days_since_full`);
    const min = this.reader.packNum(pack, "min_cell_voltage");
    const max = this.reader.packNum(pack, "max_cell_voltage");
    return (
      (days !== null && days >= RECOMMEND_DAYS) ||
      (min !== null && max !== null && Math.round((max - min) * 1000) >= RECOMMEND_DELTA_MV)
    );
  }

  /** The packs a run can take at all. */
  private openPacks(): number[] {
    return this.choosablePacks().filter((n) => !this.isFull(n));
  }

  /** The mask to write for these packs: 0 where they are all there are. */
  private packMask(chosen: number[]): number {
    const open = this.openPacks();
    if (chosen.length === open.length) return 0;
    return chosen.reduce((mask, n) => mask | (1 << (n - 1)), 0);
  }

  /** The selection first, then the start: a refused selection starts nothing. */
  private async startCalibration(packs: number[]) {
    if (this.reader.num(PACKS) !== null) {
      await this.write(this.controls.setNumber(PACKS, this.packMask(packs)));
    }
    await this.write(this.controls.setSwitch(CALIBRATION, true));
  }

  /** One start button for each way of picking the packs. */
  private startChoices(): Choice[] {
    const choice = (key: string, tone: Choice["tone"], packs: number[]): Choice => ({
      label: this.t(key),
      tone,
      disabled: !packs.length,
      run: () => {
        this.asking = null;
        this.startCalibration(packs).catch(() => undefined);
      },
    });
    return [
      choice("customfw.start_recommended", "blue", this.openPacks().filter((n) => this.isRecommended(n))),
      choice("customfw.start_chosen", "green", this.chosenPacks()),
      choice("customfw.start_all", "violet", this.openPacks()),
    ];
  }

  private packChoice() {
    const packs = this.choosablePacks();
    if (!packs.length) return nothing;
    return html`
      <div class="packs">
        <div class="label">${this.t("customfw.packs_for_run")}</div>
        <div class="cols" aria-hidden="true">
          <span></span><span></span><span>SoC</span><span>Min V</span><span>Max V</span><span>Δ mV</span>
        </div>
        ${packs.map((n) => {
          const full = this.isFull(n);
          const soc = this.reader.packNum(n, "soc");
          const min = this.reader.packNum(n, "min_cell_voltage");
          const max = this.reader.packNum(n, "max_cell_voltage");
          const delta = min !== null && max !== null ? max - min : null;
          return html`
            <label class=${full ? "full" : this.isRecommended(n) ? "recommended" : ""}>
              <input
                type="checkbox"
                .checked=${!full && !this.skipped.has(n)}
                ?disabled=${full}
                @change=${(e: Event) => {
                  const next = new Set(this.skipped);
                  if ((e.target as HTMLInputElement).checked) next.delete(n);
                  else next.add(n);
                  this.skipped = next;
                }}
              />
              <span>${this.t("common.pack")} ${n}</span>
              <span>${soc === null ? "" : `${this.fmt.num(soc, 0)} %`}</span>
              <span>${this.fmt.num(min, 3)}</span>
              <span>${this.fmt.num(max, 3)}</span>
              <span class=${cellDeltaFlag(delta)}>${this.fmt.millivolts(delta)}</span>
              ${full
                ? html`<span class="skipped">${this.t("customfw.pack_skipped")}</span>`
                : nothing}
            </label>
          `;
        })}
        <div class="note">
          ${this.t("customfw.recommended_hint", {
            days: String(RECOMMEND_DAYS),
            delta: String(RECOMMEND_DELTA_MV),
          })}
        </div>
        ${this.openPacks().length
          ? nothing
          : html`<div class="note">${this.t("customfw.no_pack_chosen")}</div>`}
      </div>
    `;
  }

  /** Which packs a run takes, while one runs or a selection waits for it. */
  private packsRow(key: string) {
    const mask = this.reader.num(key);
    if (mask === null) return nothing;
    const running = this.reader.rawState(CALIBRATION)?.state === "on";
    if (!running && !mask) return nothing;
    const list = this.packs.filter((n) => mask & (1 << (n - 1)));
    return this.row(
      this.t(running ? "customfw.packs_running" : "customfw.packs_selected"),
      mask ? list.map((n) => `${this.t("common.pack")} ${n}`).join(", ") : this.t("customfw.all_packs"),
      "",
      { wrap: true },
    );
  }

  private question() {
    const asked = this.asking;
    const key = asked?.key ?? null;
    const on = asked?.on ?? true;
    const choosing = key === CALIBRATION && this.choosablePacks().length > 0;
    return html`
      <mk-confirm
        ?open=${key !== null}
        heading=${key ? this.reader.label(key) : ""}
        message=${key ? this.t((on ? ASK_BEFORE_ON : ASK_BEFORE_OFF)[key]) : ""}
        confirmLabel=${key
          ? this.t(
              key === CALIBRATION
                ? "customfw.calibration_start"
                : on
                  ? "customfw.external_on"
                  : "customfw.external_off",
            )
          : ""}
        cancelLabel=${this.t("control.cancel")}
        .choices=${choosing ? this.startChoices() : undefined}
        .onConfirm=${() => {
          this.asking = null;
          if (!key) return;
          const action =
            key === CALIBRATION && on
              ? this.startCalibration([])
              : this.write(this.controls.setSwitch(key, on));
          action.catch(() => undefined);
        }}
        .onCancel=${() => (this.asking = null)}
        >${choosing ? this.packChoice() : nothing}</mk-confirm
      >
    `;
  }

  /** The state, a button that changes it, and what has to be known before. */
  private externalCharge(key: string) {
    const state = this.reader.rawState(key)?.state;
    if (state === undefined) return nothing;
    const on = state === "on";
    const known = on || state === "off";
    return html`
      ${known
        ? this.row(this.t("customfw.external_state"), this.t(on ? "customfw.state_on" : "customfw.state_off"))
        : nothing}
      <button
        class="action"
        ?disabled=${!known || !this.reader.writable(key)}
        @click=${() => {
          this.switchTo(key, !on);
        }}
      >
        ${this.t(on ? "customfw.external_off" : "customfw.external_on")}
      </button>
      <div class="note">${this.t("customfw.external_hint")}</div>
      ${this.gridWindow()
        ? html`<div class="note">${this.t("customfw.external_grid_hint")}</div>`
        : nothing}
      ${this.reader.num("custom_fw_external_charge_power") === null
        ? nothing
        : html`<div class="note">${this.t("customfw.external_power_hint")}</div>`}
    `;
  }

  /**
   * The wider grid frequency window needs control 9027, which the pack
   * selection shows, and inverter firmware 8022 ("802.2").
   */
  private gridWindow(): boolean {
    return this.reader.num(PACKS) !== null && this.reader.rawState("vns_version")?.state === "802.2";
  }

  private clock(key: string) {
    const r = this.reader;
    const raw = r.entityId(key) ? r.str(key) : null;
    const at = raw ? new Date(raw) : null;
    if (!at || Number.isNaN(at.getTime())) return nothing;
    return this.row(
      r.label(key),
      at.toLocaleString(undefined, { hourCycle: this.fmt.amPm ? "h12" : "h23" }),
    );
  }

  /** "Pack 2: 3 d · 4 cycles"; a dash for what the device does not know. */
  private sinceFull(key: string) {
    const r = this.reader;
    const [, pack, kind] = SINCE_FULL.exec(key)!;
    const days = `custom_fw_pack_${pack}_days_since_full`;
    const cycles = `custom_fw_pack_${pack}_cycles_since_full`;
    // One row per pack, written by the first of the two that is there.
    if (kind === "cycles" && shows(r, days)) return nothing;
    const figure = (k: string) => (shows(r, k) ? r.num(k) : null);
    const d = figure(days);
    const c = figure(cycles);
    return this.row(
      `${this.t("common.pack")} ${pack}`,
      [
        d === null ? "—" : this.t("customfw.days", { count: this.fmt.num(d, 0) }),
        c === null ? "—" : this.t("customfw.cycles", { count: this.fmt.num(c, 0) }),
      ].join(" · "),
    );
  }

  /** What belongs under the limit card's sliders. */
  private limitNotes() {
    if (!this.card.keys.includes("custom_fw_charge_limit")) return nothing;
    if (shows(this.reader, "custom_fw_charge_limit")) {
      return html`<div class="note">${this.t("customfw.limit_per_pack")}</div>`;
    }
    // The counters come with the same control firmware, whatever the BMS.
    return shows(this.reader, "custom_fw_pack_1_days_since_full")
      ? html`<div class="note">${this.t("customfw.limit_needs_bms")}</div>`
      : nothing;
  }

  /**
   * The row of a fault or flag word: its set bits by name, or "None" for zero.
   * Null when there is a number that has no name.
   */
  private flags(key: string) {
    const r = this.reader;
    const names = r.attr<string[] | null>(key, "active_faults", null);
    const zero = ZERO_IS_NONE.has(key) && r.str(key) !== null && Number(r.str(key)) === 0;
    if (!names && !zero) return null;
    return this.row(r.label(key), names?.join(", ") || this.t("customfw.no_flags"), names?.length ? "" : "ok", {
      wrap: true,
    });
  }

  private field(key: string) {
    // Drawn together by the meter section.
    if (METER_KEYS.includes(key)) return nothing;
    // The whole int16 range: typed, not dragged.
    if (key === "custom_fw_power_offset" && this.reader.attr(key, "max", 0) >= 32767) {
      return this.input(key);
    }
    if (SINCE_FULL.test(key)) return shows(this.reader, key) ? this.sinceFull(key) : nothing;
    if (CODES.includes(key)) return this.flags(key) ?? this.codeRow(key);
    if (key === "custom_fw_device_clock") return this.clock(key);
    if (SELECTS.includes(key)) return this.segment(key);
    if (key === CALIBRATION) return this.calibrationButton(key);
    if (key === PACKS) return this.packsRow(key);
    if (key === EXTERNAL) return this.externalCharge(key);
    if (SWITCHES.includes(key)) return this.toggle(key);
    if (NUMBERS.includes(key)) return this.slider(key);
    if (FLAGS.includes(key)) return this.flag(key);
    if (key.startsWith("custom_fw_ct_power")) return this.kv(key, 0);
    if (key.includes("_energy_") || key.includes("_grid_")) return this.kv(key, 2);
    return this.reading(key);
  }

  render() {
    return html`
      <div class="panel">
        <div class="head">
          <div class="label">${this.t(this.card.title)}</div>
          <span class="badge">Custom FW</span>
        </div>
        ${this.error ? html`<p class="error" role="alert">${this.error}</p>` : nothing}
        ${this.card.keys
          .filter((key) => present(this.reader, key) && !SINCE_FULL.test(key))
          .map((key) => this.field(key))}
        ${this.meter()} ${this.limitNotes()}
        ${this.card.keys
          .filter((key) => SINCE_FULL.test(key))
          .map((key) => this.field(key))}
      </div>
      ${this.question()}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "mk-fw-card": MkFwCard;
  }
}
