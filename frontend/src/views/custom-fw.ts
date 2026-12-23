import { html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { customElement } from "../define";
import { MkView } from "./view-base";
import { baseStyles } from "../styles";
import type { DeviceControls } from "../controls";
import "../components/mk-slider";
import "../components/mk-segment";
import "../components/mk-toggle";

/** The cards of the tab; inside a card, what belongs together stands together. */
const CARDS: [title: string, keys: string[]][] = [
  [
    "customfw.control",
    [
      "custom_fw_work_mode",
      "custom_fw_remote_mode",
      "custom_fw_power_offset",
      "custom_fw_control_ratio",
      "custom_fw_parallel_mode",
    ],
  ],
  [
    "customfw.pv",
    [
      "custom_fw_surplus_mode",
      "custom_fw_surplus_active",
      "custom_fw_pv_power_limit",
      "custom_fw_pv_inputs",
      "custom_fw_mppt_mode",
      "custom_fw_mppt_channel",
    ],
  ],
  [
    "customfw.battery",
    [
      "custom_fw_depth_of_discharge",
      "custom_fw_discharge_release_offset",
      "custom_fw_eps_reserve_enabled",
      "custom_fw_eps_reserve_active",
      "custom_fw_bms_force_charge",
      "custom_fw_calibration",
      "custom_fw_calibration_power",
      "custom_fw_calibration_hold_power",
      "custom_fw_calibration_status",
    ],
  ],
  [
    "customfw.balancing",
    [
      "custom_fw_balancing_active",
      ...[1, 2, 3, 4, 5, 6, 7].map((n) => `custom_fw_balancing_pack_${n}`),
    ],
  ],
  [
    "customfw.meter",
    [
      "custom_fw_ct_profile",
      "custom_fw_meter_source_type",
      "custom_fw_meter_data_valid",
      "custom_fw_meter_data_fresh",
      "custom_fw_ct_power_phase_1",
      "custom_fw_ct_power_phase_2",
      "custom_fw_ct_power_phase_3",
    ],
  ],
  [
    "customfw.device",
    [
      "custom_fw_device_class",
      "custom_fw_led",
      "custom_fw_led_brightness",
      "custom_fw_ble_advertising",
    ],
  ],
  [
    "customfw.energy",
    [
      "custom_fw_pv_energy_day",
      "custom_fw_pv_energy_month",
      "custom_fw_grid_buy_day",
      "custom_fw_grid_buy_month",
      "custom_fw_grid_buy_total",
      "custom_fw_grid_sell_day",
      "custom_fw_grid_sell_month",
      "custom_fw_grid_sell_total",
    ],
  ],
];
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
  "custom_fw_depth_of_discharge",
  "custom_fw_discharge_release_offset",
  "custom_fw_pv_power_limit",
  "custom_fw_power_offset",
  "custom_fw_control_ratio",
  "custom_fw_calibration_power",
  "custom_fw_calibration_hold_power",
  "custom_fw_led_brightness",
];
/** Settings only some builds serve: shown once the device answers for them. */
const BUILD_GATED = ["custom_fw_calibration_hold_power"];
/** 0 is off, anything else starts here. */
const ZERO_OR_MIN: Record<string, number> = { custom_fw_calibration_hold_power: 25 };
const SELECTS = [
  "custom_fw_surplus_mode",
  "custom_fw_device_class",
  "custom_fw_ct_profile",
  "custom_fw_parallel_mode",
];
const SWITCHES = ["custom_fw_calibration", "custom_fw_led", "custom_fw_ble_advertising"];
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

/**
 * Everything only the custom control firmware offers. The tab exists only when
 * the integration created such entities; disabled ones are not listed.
 */
@customElement("mk-view-custom-fw")
export class MkViewCustomFw extends MkView {
  @property({ attribute: false }) controls!: DeviceControls;

  /** Why the last write was refused; empty once one goes through. */
  @state() private error = "";

  static styles = [
    baseStyles,
    css`
      .cards {
        grid-template-columns: 1fr 1fr;
      }
      @media (max-width: 1100px) {
        .cards {
          grid-template-columns: 1fr;
        }
      }
      button.action {
        margin-top: 12px;
        font-family: var(--mk-mono);
        font-size: 10.5px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 9px 15px;
        color: var(--mk-fg-2);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        cursor: pointer;
      }
      button.action:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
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
        .value=${r.num(key)}
        .min=${r.attr(key, "min", 0)}
        .max=${r.attr(key, "max", 100)}
        .step=${r.attr(key, "step", 1)}
        unit=${r.unit(key)}
        .zeroOrMin=${ZERO_OR_MIN[key] ?? 0}
        ?disabled=${!r.writable(key)}
        .formatNumber=${(v: number | null) => this.fmt.num(v, 0)}
        .onCommit=${(value: number) => this.write(this.controls.setNumber(key, value))}
      ></mk-slider>
    `;
  }

  private segment(key: string) {
    const r = this.reader;
    if (!r.entityId(key)) return nothing;
    return html`
      <mk-segment
        label=${r.label(key)}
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
        .checked=${raw && raw.state !== "unavailable" ? raw.state === "on" : null}
        .onToggle=${(on: boolean) => {
          this.write(this.controls.setSwitch(key, on)).catch(() => undefined);
        }}
      ></mk-toggle>
    `;
  }

  private clockCard() {
    const r = this.reader;
    const raw = r.entityId("custom_fw_device_clock") ? r.str("custom_fw_device_clock") : null;
    const at = raw ? new Date(raw) : null;
    const button = "custom_fw_set_clock";
    if (!raw && !r.entityId(button)) return nothing;
    return html`
      <div class="panel">
        <div class="head"><div class="label">${this.t("customfw.clock")}</div></div>
        ${at && !Number.isNaN(at.getTime())
          ? this.row(r.label("custom_fw_device_clock"), at.toLocaleString(undefined, { hourCycle: this.fmt.amPm ? "h12" : "h23" }))
          : nothing}
        ${r.entityId(button)
          ? html`<button
              class="action"
              ?disabled=${!this.controls.isAdmin || !r.writable(button)}
              @click=${() =>
                void this.write(this.controls.press(button)).catch(() => undefined)}
            >
              ${r.label(button)}
            </button>`
          : nothing}
      </div>
    `;
  }

  private field(key: string) {
    if (SELECTS.includes(key)) return this.segment(key);
    if (SWITCHES.includes(key)) return this.toggle(key);
    if (NUMBERS.includes(key)) return this.slider(key);
    if (FLAGS.includes(key)) return this.flag(key);
    if (key.startsWith("custom_fw_ct_power")) return this.kv(key, 0);
    if (key.includes("_energy_") || key.includes("_grid_")) return this.kv(key, 2);
    return this.reading(key);
  }

  private card(title: string, keys: string[], render: (key: string) => unknown) {
    if (!keys.some((key) => this.reader.entityId(key))) return nothing;
    return html`
      <div class="panel">
        <div class="head"><div class="label">${this.t(title)}</div></div>
        ${keys.map(render)}
      </div>
    `;
  }

  render() {
    return html`
      ${this.error ? html`<p role="alert">${this.error}</p>` : nothing}
      <div class="grid cards">
        ${CARDS.map(([title, keys]) => this.card(title, keys, (key) => this.field(key)))}
        ${this.card("customfw.codes", CODES, (key) => this.codeRow(key))}
        ${this.clockCard()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "mk-view-custom-fw": MkViewCustomFw;
  }
}
