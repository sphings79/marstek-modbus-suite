import { html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { customElement } from "../define";
import { MkView } from "./view-base";
import { baseStyles } from "../styles";
import type { DeviceControls } from "../controls";
import type { ScheduleRow } from "../components/mk-schedule";
import { schedulePowerKeys } from "../entities";
import "../components/mk-slider";
import "../components/mk-confirm";
import "../components/mk-segment";
import "../components/mk-toggle";
import "../components/mk-schedule";
import { fwCards, fwStyles, type FwCard } from "../components/mk-fw-card";

const POWER_KEYS = ["set_charge_power", "set_discharge_power"];
const LIMIT_KEYS = ["max_charge_power", "max_discharge_power"];
const SCHEDULES = [1, 2, 3, 4, 5, 6];

const FW_CARDS: FwCard[] = [
  {
    title: "customfw.external",
    keys: ["custom_fw_external_charge_power", "custom_fw_external_charge"],
  },
  {
    title: "customfw.calibration",
    keys: [
      "custom_fw_calibration_power",
      "custom_fw_calibration_hold_power",
      "custom_fw_calibration_packs",
      "custom_fw_calibration",
      "custom_fw_calibration_status",
    ],
  },
  {
    title: "customfw.control",
    keys: [
      "custom_fw_work_mode",
      "custom_fw_remote_mode",
      "custom_fw_power_offset",
      "custom_fw_control_ratio",
      "custom_fw_parallel_mode",
    ],
  },
  {
    title: "customfw.limit",
    keys: [
      "custom_fw_charge_limit",
      "custom_fw_charge_limit_offset",
      "custom_fw_min_soc",
      "custom_fw_discharge_release_offset",
      "custom_fw_eps_reserve_enabled",
      "custom_fw_eps_reserve_active",
    ],
  },
  {
    title: "customfw.battery",
    keys: [
      "custom_fw_bms_force_charge",
      "custom_fw_low_balancing",
      "custom_fw_intermediate_stage",
    ],
  },
  {
    title: "customfw.meter",
    keys: [
      "custom_fw_meter_type",
      "custom_fw_meter_source_type",
      "custom_fw_meter_target",
      "custom_fw_charge_threshold",
      "custom_fw_discharge_threshold",
      "custom_fw_shelly_ip",
      "custom_fw_meter_ip",
      "custom_fw_ct_id",
      "custom_fw_meter_search_state",
      "custom_fw_ct_profile",
      "custom_fw_meter_data_valid",
      "custom_fw_meter_data_fresh",
      "custom_fw_ct_power_phase_1",
      "custom_fw_ct_power_phase_2",
      "custom_fw_ct_power_phase_3",
    ],
  },
];

/** Seconds within which an outside change counts as having overwritten us. */
const OVERWRITE_WINDOW_S = 30;

@customElement("mk-view-control")
export class MkViewControl extends MkView {
  @property({ attribute: false }) controls!: DeviceControls;

  /** Keys this panel wrote to, and when, to notice when something else wins. */
  @state() private wrote: Record<string, number> = {};
  @state() private confirmReset = false;
  /** Why the last schedule change was refused; empty once one goes through. */
  @state() private scheduleError = "";
  /** Why the last change of a limit, mode or the restart was refused. */
  @state() private actionError = "";

  static styles = [
    baseStyles,
    fwStyles,
    css`
      .top {
        grid-template-columns: 1fr 1fr 1fr;
      }
      @media (max-width: 1200px) {
        .top {
          grid-template-columns: 1fr;
        }
      }
      .stack > * + * {
        margin-top: 18px;
      }
      .below {
        margin-top: var(--mk-gap);
        grid-template-columns: 1fr;
      }
      .warn-note {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        padding: 10px 13px;
        border: 1px solid var(--mk-warn);
        background: var(--mk-surface-2);
        margin-bottom: var(--mk-gap);
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-fg-2);
      }
      .warn-note b {
        color: var(--mk-warn);
        flex: none;
      }
      .sched-error {
        margin: 12px 0 0;
      }
      .danger {
        display: flex;
        gap: 10px;
        align-items: center;
        flex-wrap: wrap;
      }
      button.action {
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
      button.action:hover {
        border-color: var(--mk-warn);
        color: var(--mk-warn);
      }
      button.action:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
    `,
  ];

  private note(key: string) {
    this.wrote = { ...this.wrote, [key]: Date.now() };
  }

  /**
   * True when the value changed after we wrote it, within the window.
   *
   * An external controller writing the same registers - a zero-feed-in
   * regulation, say - will overwrite anything set here within seconds. Better
   * to say so than to let the reader think the control is broken.
   */
  private overwritten(key: string): boolean {
    const at = this.wrote[key];
    if (!at) return false;
    const changed = this.reader.rawState(key)?.last_updated;
    if (!changed) return false;
    const delta = (new Date(changed).getTime() - at) / 1000;
    return delta > 0.5 && delta < OVERWRITE_WINDOW_S;
  }

  /** Run a schedule write and keep its refusal on screen. */
  private async schedule(write: Promise<unknown> | undefined): Promise<boolean> {
    try {
      await write;
      this.scheduleError = "";
      return true;
    } catch (err) {
      const e = err as {
        translation_key?: string;
        translation_placeholders?: Record<string, string>;
        message?: string;
      };
      this.scheduleError = e.translation_key?.startsWith("schedule_")
        ? this.t(`control.err.${e.translation_key}`, e.translation_placeholders)
        : (e.message ?? String(err));
      return false;
    }
  }

  /**
   * Run a write and keep a refusal on screen. Rethrows, so a slider that
   * marked itself pending can let go of the value it never got.
   */
  private async action(write: Promise<unknown>): Promise<unknown> {
    try {
      const result = await write;
      this.actionError = "";
      return result;
    } catch (err) {
      this.actionError = await this.controls.errorText(err);
      throw err;
    }
  }

  /** The device takes no other charge power while the charge source is on. */
  private get externalOn(): boolean {
    return (
      this.reader.num("custom_fw_external_charge_power") !== null &&
      this.reader.rawState("custom_fw_external_charge")?.state === "on"
    );
  }

  private slider(key: string) {
    const r = this.reader;
    if (!r.entityId(key)) return nothing;
    return html`
      <mk-slider
        label=${r.label(key)}
        .tag=${this.storageTag(key)}
        .value=${r.num(key)}
        .min=${r.attr(key, "min", 0)}
        .max=${r.attr(key, "max", 100)}
        .step=${r.attr(key, "step", 1)}
        unit=${r.unit(key)}
        offText=${key === "charge_to_soc" ? this.t("control.no_target") : ""}
        ?disabled=${!r.writable(key) || (key === "set_charge_power" && this.externalOn)}
        .formatNumber=${(v: number | null) => this.fmt.num(v, 0)}
        .onCommit=${(value: number) => {
          this.note(key);
          return this.action(this.controls.setNumber(key, value));
        }}
      ></mk-slider>
    `;
  }

  private segment(key: string, hintKey = "") {
    const r = this.reader;
    if (!r.entityId(key)) return nothing;
    const options = r.attr<string[]>(key, "options", []);
    return html`
      <mk-segment
        label=${r.label(key)}
        .tag=${this.storageTag(key)}
        hint=${hintKey ? this.t(hintKey) : ""}
        .value=${r.rawState(key)?.state ?? null}
        .options=${options.map((value) => ({
          value,
          label: this.t(`control.opt.${value}`),
        }))}
        ?disabled=${!r.writable(key)}
        .onSelect=${(option: string) => {
          this.note(key);
          this.action(this.controls.selectOption(key, option)).catch(() => undefined);
        }}
      ></mk-segment>
    `;
  }

  private toggle(key: string, hintKey: string) {
    const r = this.reader;
    if (!r.entityId(key)) return nothing;
    const raw = r.rawState(key);
    return html`
      <mk-toggle
        label=${r.label(key)}
        .tag=${this.storageTag(key)}
        hint=${this.t(hintKey)}
        ?disabled=${r.locked(key)}
        .checked=${raw && raw.state !== "unavailable" ? raw.state === "on" : null}
        .onToggle=${(on: boolean) => {
          this.note(key);
          this.action(this.controls.setSwitch(key, on)).catch(() => undefined);
        }}
      ></mk-toggle>
    `;
  }

  private get scheduleRows(): ScheduleRow[] {
    const r = this.reader;
    return SCHEDULES.filter((i) => r.entityId(`schedule_${i}_start`)).map((i) => {
      const modeKey = r.firstKey(schedulePowerKeys(i)) ?? `schedule_${i}_mode`;
      const enabled = r.rawState(`schedule_${i}_enabled`);
      return {
        index: i,
        enabled:
          enabled && enabled.state !== "unavailable" ? enabled.state === "on" : null,
        start: r.num(`schedule_${i}_start`),
        end: r.num(`schedule_${i}_end`),
        power: r.num(modeKey),
        powerMin: r.attr(modeKey, "min", -2500),
        powerMax: r.attr(modeKey, "max", 2500),
        powerStep: r.attr(modeKey, "step", 1),
        days: r.attr<string[] | null>(`schedule_${i}_days`, "days", null),
      };
    });
  }

  /**
   * The lower end and the model's upper end of the two maximum powers, read
   * off the entity. On the Venus D, A and E v3 the slider starts at 50 W: the
   * firmware does not take 0 there, so stopping goes through the force mode
   * or a set point of 0 instead. The Venus E v1/v2 still starts at 0 and gets
   * no such sentence.
   */
  private limitsFloorHint() {
    const key = LIMIT_KEYS.find((k) => this.reader.entityId(k));
    if (!key) return nothing;
    const min = Number(this.reader.attr(key, "min", 0));
    const max = Number(this.reader.attr(key, "max", 0));
    if (!(min > 0) || !(max > 0)) return nothing;
    return this.t("control.limits_floor", {
      min: this.fmt.num(min, 0),
      max: this.fmt.num(max, 0),
    });
  }

  /**
   * The user work mode select already shows the mode the custom firmware runs,
   * so its own reading of it only stands in where that select is not there.
   */
  private fwCards(): FwCard[] {
    if (!this.reader.entityId("user_work_mode")) return FW_CARDS;
    return FW_CARDS.map((c) => ({
      ...c,
      keys: c.keys.filter((key) => key !== "custom_fw_work_mode"),
    }));
  }

  render() {
    const t = this.t;
    const clashes = [...POWER_KEYS, ...LIMIT_KEYS].filter((k) => this.overwritten(k));
    const rows = this.scheduleRows;

    return html`
      ${clashes.length
        ? html`<div class="warn-note">
            <b>!</b>
            <span>
              ${t("control.overwritten", {
                names: clashes.map((k) => this.reader.label(k)).join(", "),
              })}
            </span>
          </div>`
        : nothing}

      <div class="grid top">
        <div class="panel stack">
          <div class="head"><div class="label">${t("control.power")}</div></div>
          ${POWER_KEYS.map((k) => this.slider(k))}
          <div class="note">${t("control.power_hint")}</div>
          ${this.externalOn
            ? html`<div class="note">${t("control.external_locked")}</div>`
            : nothing}
        </div>

        <div class="panel stack">
          <div class="head"><div class="label">${t("control.limits")}</div></div>
          ${LIMIT_KEYS.map((k) => this.slider(k))} ${this.slider("charge_to_soc")}
          <div class="note">${t("control.limits_hint")} ${this.limitsFloorHint()}</div>
        </div>

        <div class="panel stack">
          <div class="head"><div class="label">${t("control.mode")}</div></div>
          ${this.segment("user_work_mode", "control.mode_hint")}
          ${this.segment("force_mode")}
          <div>
            ${this.toggle("backup_function", "control.backup_hint")}
            ${this.toggle("rs485_control_mode", "control.rs485_hint")}
          </div>
        </div>
      </div>

      ${this.actionError
        ? html`<div class="warn-note sched-error" role="alert">
            <b>!</b><span>${this.actionError}</span>
          </div>`
        : nothing}

      ${fwCards(this, this.fwCards())}

      <div class="grid below">
        <div class="panel stack">
          <div class="head"><div class="label">${t("control.polling")}</div></div>
          ${this.segment("modbus_device_polling")}
          <div class="note">${t("control.polling_hint")}</div>
        </div>
      </div>

      <div class="grid below">
        <div class="panel">
          <div class="head">
            <div class="label">${t("control.schedules")}${this.storageTag("schedule_1_start")}</div>
            <div class="label">${t("control.schedules_axis")}</div>
          </div>
          ${rows.length
            ? html`
                <mk-schedule
                  .rows=${rows}
                  ?disabled=${this.reader.locked("schedule")}
                  .amPm=${this.fmt.amPm}
                  .labels=${{
                    window: t("control.window"),
                    power: t("control.sched_power"),
                    days: t("control.days"),
                    active: t("control.active"),
                  }}
                  .dayLabel=${(d: string) => t(`control.day.${d}`)}
                  .formatNumber=${(v: number | null) => this.fmt.num(v, 0)}
                  .onEnable=${(i: number, on: boolean) =>
                    this.schedule(this.controls.setSwitch(`schedule_${i}_enabled`, on))}
                  .onWindow=${(i: number, start: number, end: number) =>
                    this.schedule(
                      this.controls.setSchedule(`schedule_${i}_start`, { start, end }),
                    )}
                  .onPower=${(i: number, watts: number) =>
                    this.schedule(
                      this.controls.setNumber(
                        this.reader.firstKey(schedulePowerKeys(i)) ?? `schedule_${i}_mode`,
                        watts,
                      ),
                    )}
                  .onDays=${(i: number, days: string[]) =>
                    this.schedule(
                      this.controls.setSchedule(`schedule_${i}_start`, { days }),
                    )}
                ></mk-schedule>
              `
            : html`<div class="note">${t("control.no_schedules")}</div>`}
          ${this.scheduleError
            ? html`<div class="warn-note sched-error" role="alert">
                <b>!</b><span>${this.scheduleError}</span>
              </div>`
            : nothing}
          <div class="note">${t("control.schedules_hint")}</div>
        </div>
      </div>

      ${this.reader.entityId("reset_device")
        ? html`
            <div class="grid below">
              <div class="panel">
                <div class="head"><div class="label">${t("control.device")}</div></div>
                <div class="danger">
                  <button
                    class="action"
                    ?disabled=${!this.reader.writable("reset_device")}
                    @click=${() => (this.confirmReset = true)}
                  >
                    ${t("control.reset")}
                  </button>
                  ${this.storageTag("reset_device")}
                </div>
                <mk-confirm
                  ?open=${this.confirmReset}
                  heading=${t("control.reset_title")}
                  message=${t("control.reset_message")}
                  confirmLabel=${t("control.reset_confirm")}
                  cancelLabel=${t("control.cancel")}
                  .onConfirm=${() => {
                    this.confirmReset = false;
                    this.action(this.controls.press("reset_device")).catch(() => undefined);
                  }}
                  .onCancel=${() => (this.confirmReset = false)}
                ></mk-confirm>
              </div>
            </div>
          `
        : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "mk-view-control": MkViewControl;
  }
}
