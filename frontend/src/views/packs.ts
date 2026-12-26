import { html, css, nothing } from "lit";
import { property } from "lit/decorators.js";
import type { DeviceControls } from "../controls";
import { customElement } from "../define";
import { MkView } from "./view-base";
import { baseStyles } from "../styles";
import { fwCards, fwStyles, type FwCard } from "../components/mk-fw-card";
import type { PackFill } from "../components/mk-pack-bars";
import "../components/mk-pack-bars";
import "../components/mk-stat";
import { CAPACITY_KEYS, mosConducts } from "../entities";
import {
  cellDeltaFlag,
  SPREAD_WARN_PP,
  SPREAD_CRIT_PP,
  spreadScale,
  spreadTone,
  packIsOutlier,
} from "../thresholds";

const FW_CARDS: FwCard[] = [
  {
    title: "customfw.limit",
    keys: [
      "custom_fw_charge_limit",
      "custom_fw_charge_limit_offset",
      ...[1, 2, 3, 4, 5, 6, 7].flatMap((n) => [
        `custom_fw_pack_${n}_days_since_full`,
        `custom_fw_pack_${n}_cycles_since_full`,
      ]),
    ],
  },
  {
    title: "customfw.balancing",
    keys: [
      "custom_fw_balancing_active",
      ...[1, 2, 3, 4, 5, 6, 7].map((n) => `custom_fw_balancing_pack_${n}`),
    ],
  },
];

@customElement("mk-view-packs")
export class MkViewPacks extends MkView {
  @property({ attribute: false }) controls!: DeviceControls;

  /** Discharge floor in percent, so the columns can show where it sits. */
  static properties = {
    floor: { type: Number },
    spreadWarn: { type: Number },
    spreadCrit: { type: Number },
  };
  declare floor: number | null;
  /**
   * When the packs count as drifting apart, from the panel settings.
   *
   * Held here rather than read from thresholds.ts directly so the tile and the
   * table below it cannot end up judging by different numbers - which is
   * exactly what happened while the table carried a hardcoded rule of its own.
   */
  declare spreadWarn: number;
  declare spreadCrit: number;

  /**
   * Lower limit the backup socket reaches, read off the reserve sensor rather
   * than hard-coded: only some models have one, and the sensor is where the
   * figure is already defined.
   */
  private get backupFloor(): number | null {
    if (!this.reader.entityId("backup_reserve_energy")) return null;
    const value = this.reader.attr<number | null>(
      "backup_reserve_energy",
      "backup_floor_percent",
      null,
    );
    return typeof value === "number" && value >= 0 && value < 100 ? value : null;
  }

  constructor() {
    super();
    this.floor = null;
    this.spreadWarn = SPREAD_WARN_PP;
    this.spreadCrit = SPREAD_CRIT_PP;
  }

  static styles = [
    baseStyles,
    fwStyles,
    css`
      /* The working pack, marked rather than coloured: it is information, and
         the two alarm tones in this table are already spoken for. */
      tr.conducting > td:first-child {
        box-shadow: inset 2px 0 0 var(--mk-accent);
      }
      .balancing {
        font-size: 10px;
        color: var(--mk-accent);
        white-space: nowrap;
      }
      .live {
        display: inline-block;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        margin-left: 6px;
        vertical-align: 1px;
        background: var(--mk-accent);
      }

      .tiles {
        grid-template-columns: repeat(6, 1fr);
        margin-bottom: var(--mk-gap);
      }
      @media (max-width: 1400px) {
        .tiles {
          grid-template-columns: repeat(3, 1fr);
        }
      }
      @media (max-width: 700px) {
        .tiles {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      .table-wrap {
        margin-top: var(--mk-gap);
      }
    `,
  ];

  /** Nominal capacity of a single pack, used to turn a percentage into kWh. */
  private get packCapacity(): number | null {
    const total = this.reader.numFirst(CAPACITY_KEYS);
    const count = this.packs.length;
    return total !== null && count ? total / count : null;
  }

  private get fills(): PackFill[] {
    const r = this.reader;
    const f = this.fmt;
    const per = this.packCapacity;

    return this.packs.map((i) => {
      const soc = r.packNum(i, "soc");
      const min = r.packNum(i, "min_cell_voltage");
      const max = r.packNum(i, "max_cell_voltage");
      return {
        index: i,
        soc,
        energy: soc === null || per === null ? null : (soc / 100) * per,
        socLabel: soc === null ? undefined : `${f.num(soc, 1)} %`,
        note:
          min === null || max === null
            ? undefined
            : `${f.num(min, 3)} – ${f.num(max, 3)} V`,
      };
    });
  }

  render() {
    const r = this.reader;
    const f = this.fmt;
    const t = this.t;
    const fills = this.fills;

    const socs = fills.map((p) => p.soc).filter((v): v is number => v !== null);
    const mean = socs.length ? socs.reduce((a, b) => a + b, 0) / socs.length : null;
    const spread = socs.length ? Math.max(...socs) - Math.min(...socs) : null;
    const cycles = this.packs
      .map((i) => r.packNum(i, "cycle_count"))
      .filter((v): v is number => v !== null);

    return html`
      ${this.disabledPackNote([
        "max_cell_voltage",
        "min_cell_voltage",
        "mos_temperature",
        "env_temperature",
        "cell_temperature_1",
        "mos_status",
      ])}
      <div class="grid tiles">
        <mk-stat
          label=${r.label("battery_soc")}
          value=${f.num(r.num("battery_soc"), 0)}
          unit="%"
          foot=${t("packs.device_reading")}
        ></mk-stat>
        <mk-stat
          label=${t("packs.mean_soc")}
          value=${f.num(mean, 1)}
          unit="%"
          foot=${t("packs.from_n_packs", { count: fills.length })}
        ></mk-stat>
        <mk-stat
          label=${t("packs.spread")}
          value=${f.num(spread, 1)}
          unit="%"
          tone=${spreadTone(spread, this.spreadWarn, this.spreadCrit)}
          .bar=${spread}
          .max=${spreadScale(this.spreadCrit)}
        ></mk-stat>
        <mk-stat
          label=${t("packs.stored_total")}
          value=${f.num(r.num("stored_energy"), 2)}
          unit="kWh"
          foot=${r.numFirst(CAPACITY_KEYS) === null
            ? ""
            : t("packs.of_max", {
                value: f.num(r.numFirst(CAPACITY_KEYS), 2),
              })}
        ></mk-stat>
        <mk-stat
          label=${t("packs.per_pack")}
          value=${f.num(this.packCapacity, 2)}
          unit="kWh"
          foot=${t("packs.nominal")}
        ></mk-stat>
        <mk-stat
          label=${t("packs.cycles_mean")}
          value=${f.num(
            cycles.length ? cycles.reduce((a, b) => a + b, 0) / cycles.length : null,
            0,
          )}
          foot=${cycles.length < this.packs.length
            ? t("packs.cycles_partial", {
                have: cycles.length,
                total: this.packs.length,
              })
            : t("packs.cycles_basis")}
        ></mk-stat>
      </div>

      <div class="panel">
        <div class="head">
          <div class="label">${t("packs.fill_title")}</div>
          <div class="label">${t("packs.fill_axis")}</div>
        </div>
        ${fills.length
          ? html`
              <mk-pack-bars
                .packs=${fills}
                .floor=${this.floor}
                .backupFloor=${this.backupFloor}
                .spread=${spread}
                .spreadWarn=${this.spreadWarn}
                packLabel=${t("common.pack")}
                energyUnit=${r.unit(r.firstKey(CAPACITY_KEYS) ?? "") || "kWh"}
                .formatNumber=${(v: number | null, d = 0) => f.num(v, d)}
              ></mk-pack-bars>
            `
          : html`<div class="note">${t("packs.none")}</div>`}
        <div class="note">
          ${this.floor === null
            ? t("packs.fill_legend_nofloor")
            : t("packs.fill_legend", { floor: f.num(this.floor, 0) })}
          ${this.backupFloor === null
            ? ""
            : ` ${t("packs.fill_legend_backup", {
                backup: f.num(this.backupFloor, 0),
              })}`}
        </div>
      </div>

      ${fills.length ? this.table(spread) : nothing}
      ${fwCards(this, FW_CARDS)}
    `;
  }

  private table(spread: number | null) {
    const r = this.reader;
    const f = this.fmt;
    const t = this.t;
    const per = this.packCapacity;

    const socs = this.packs
      .map((i) => r.packNum(i, "soc"))
      .filter((v): v is number => v !== null)
      .sort((a, b) => a - b);
    const median = socs.length ? socs[Math.floor(socs.length / 2)] : null;

    // All three temperature columns share one unit, named by the first pack
    // that reports a temperature at all. It goes in the heading rather than
    // beside every number: a bare 35,2 could be read as anything, and a unit
    // repeated down a column of figures is what stops it being scannable.
    const tempUnit = this.unitOf(
      ...this.packs.flatMap((i) => [
        `battery_${i}_mos_temperature`,
        `battery_${i}_env_temperature`,
        `battery_${i}_cell_temperature_1`,
      ]),
    );
    const degrees = (label: string) => (tempUnit ? `${label} ${tempUnit}` : label);

    return html`
      <div class="panel table-wrap">
        <div class="head"><div class="label">${t("packs.table_title")}</div></div>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th>${t("common.pack")}</th>
                <th class="n">${t("packs.col_soc")}</th>
                <th class="n">${t("packs.col_energy")}</th>
                <th class="n">${t("packs.col_min")}</th>
                <th class="n">${t("packs.col_max")}</th>
                <th class="n">${t("packs.col_delta")}</th>
                <th class="n">${t("packs.col_voltage")}</th>
                <th class="n">${t("packs.col_current")}</th>
                <th class="n">${t("packs.col_cycles")}</th>
                <th class="n">${degrees(t("packs.col_mos"))}</th>
                <th class="n">${degrees(t("packs.col_env"))}</th>
                <th class="n">${degrees(t("packs.col_ntc"))}</th>
              </tr>
            </thead>
            <tbody>
              ${this.packs.map((i) => {
                const soc = r.packNum(i, "soc");
                const min = r.packNum(i, "min_cell_voltage");
                const max = r.packNum(i, "max_cell_voltage");
                const delta = min !== null && max !== null ? max - min : null;
                const ntc = [1, 2, 3, 4]
                  .map((n) => r.num(`battery_${i}_cell_temperature_${n}`))
                  .filter((v): v is number => v !== null)
                  .map((v) => f.num(v, 1))
                  .join(" · ");
                // The device switches one pack in at a time (MOSFET status 1
                // to 3); that pack is the one doing the work right now.
                const conducting = mosConducts(r.packNum(i, "mos_status"));
                // Only ever flagged once the spread tile above is flagged
                // too - see packIsOutlier.
                const odd = packIsOutlier(soc, median, spread, this.spreadWarn);

                return html`
                  <tr class="${odd ? "flagged" : ""} ${conducting ? "conducting" : ""}">
                    <td class=${odd ? "warn" : ""}>
                      ${t("common.pack")} ${i}
                      ${conducting
                        ? html`<span class="live" title=${t("packs.conducting")}></span>`
                        : nothing}
                      ${r.balancing(i)
                        ? html`<div class="balancing">${t("common.balancing")}</div>`
                        : nothing}
                    </td>
                    <td class="n ${odd ? "warn" : ""}">${f.num(soc, 1)} %</td>
                    <td class="n">
                      ${f.num(soc === null || per === null ? null : (soc / 100) * per, 2)}
                    </td>
                    <td class="n">${f.num(min, 3)}</td>
                    <td class="n">${f.num(max, 3)}</td>
                    <td class="n ${cellDeltaFlag(delta)}">
                      ${f.millivolts(delta)} mV
                    </td>
                    <td class="n">${f.num(r.packNum(i, "voltage"), 2)}</td>
                    <td class="n">${f.num(r.packNum(i, "current"), 2)}</td>
                    <td class="n">${f.num(r.packNum(i, "cycle_count"), 0)}</td>
                    <td class="n">${f.num(r.num(`battery_${i}_mos_temperature`), 1)}</td>
                    <td class="n">${f.num(r.num(`battery_${i}_env_temperature`), 1)}</td>
                    <td class="n">${ntc || "—"}</td>
                  </tr>
                `;
              })}
            </tbody>
          </table>
        </div>
        <div class="note">
          ${t("packs.table_legend", {
            spread: f.num(this.spreadWarn, 0),
            points: f.num(this.spreadWarn / 2, 1),
          })}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "mk-view-packs": MkViewPacks;
  }
}
