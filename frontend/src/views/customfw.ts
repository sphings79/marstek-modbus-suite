import { html, css, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { customElement } from "../define";
import { MkView } from "./view-base";
import { baseStyles } from "../styles";
import type { HomeAssistant } from "../types";

// Points at this release until the documents are on the default branch; set back
// to "main" with the stable release.
const REPO = "https://github.com/sphings79/marstek-modbus-suite/blob/4.3.0-beta.6/docs";

/** Where a feature bit is operated in the panel. Bits without a place have none. */
const FEATURE_TABS: Record<number, string> = {
  0: "system", 1: "control", 2: "control", 3: "solar", 4: "system", 5: "system",
  6: "system", 7: "control", 8: "solar", 9: "control", 10: "control",
  11: "control", 12: "control", 13: "control", 14: "control", 15: "control",
  16: "packs", 17: "control", 18: "control", 19: "system", 20: "packs",
  21: "control",
};

/** Bits the panel has a name for; others show their number. */
const KNOWN_FEATURES = 25;

/** Shown first: it changes how the battery as a whole behaves. */
const CLOUD_FREE = 24;

interface VersionRow {
  part: "control" | "micro" | "bms" | "mppt";
  installed: (number | null)[];
  minimum: number | null;
  ok: boolean | null;
}

interface Info {
  paused: boolean;
  control?: number | null;
  registers_enabled?: boolean;
  block?: {
    project: number;
    build: number;
    model: number;
    stock_base: number;
    features: number[];
  } | null;
  project?: { name: string; url: string } | null;
  listed?: boolean;
  model_matches?: boolean;
  released?: boolean;
  versions?: VersionRow[];
}

const MODELS: Record<number, string> = {
  1: "Venus D",
  2: "Venus A",
  3: "Venus E v3",
  4: "Venus E v1/v2",
};

@customElement("mk-view-customfw")
export class MkViewCustomFw extends MkView {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) deviceId!: string;
  @property({ attribute: false }) language = "en";
  /** Tabs this battery has, for the links of the feature list. */
  @property({ attribute: false }) tabs: string[] = [];
  @property({ attribute: false }) onOpen!: (tab: string) => void;
  @property({ attribute: false }) onHide!: () => void;

  @state() private info: Info | null = null;
  @state() private failed = false;

  private loadedFor = "";

  static styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--mk-gap);
      }
      /* Project, versions and links side by side where there is room. */
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
        gap: var(--mk-gap);
        align-items: stretch;
      }
      .features {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(330px, 100%), 1fr));
        column-gap: 28px;
      }
      .features .row {
        flex-wrap: nowrap;
        align-items: center;
        min-height: 34px;
      }
      .features button {
        font-size: 12.5px;
        padding: 2px 8px;
      }
      .row {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 4px 12px;
        padding: 6px 0;
        border-bottom: 1px solid var(--mk-line);
      }
      .row .v {
        font-weight: 600;
      }
      .warn {
        color: var(--mk-warn);
      }
      a {
        color: var(--mk-accent);
      }
      ul.links {
        margin: 10px 0 0;
        padding-left: 18px;
        line-height: 1.9;
      }
      button {
        font: inherit;
        color: var(--mk-fg-2);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        cursor: pointer;
        padding: 4px 10px;
      }
      button:hover {
        color: var(--mk-fg);
        border-color: var(--mk-fg-2);
      }
      button.hide {
        padding: 9px 14px;
        align-self: flex-start;
      }
    `,
  ];

  protected updated(): void {
    if (this.hass && this.deviceId && this.loadedFor !== this.deviceId) {
      void this.load();
    }
  }

  private async load(): Promise<void> {
    const device = this.deviceId;
    this.loadedFor = device;
    this.info = null;
    this.failed = false;
    try {
      const info = await this.hass.callWS<Info>({
        type: "marstek_modbus_suite/custom_fw/info",
        device_id: device,
      });
      if (this.loadedFor === device) this.info = info;
    } catch {
      if (this.loadedFor === device) this.failed = true;
    }
  }

  private card(title: string, body: TemplateResult | TemplateResult[]) {
    return html`<div class="panel">
      <div class="head"><div class="label">${title}</div></div>
      ${body}
    </div>`;
  }

  private line(label: string, value: unknown, warn = false) {
    return html`<div class="row">
      <span>${label}</span><span class="v ${warn ? "warn" : ""}">${value}</span>
    </div>`;
  }

  render() {
    return html`${this.body()}
      <button class="hide" type="button" @click=${() => this.onHide()}>
        ${this.t("fwinfo.hide")}
      </button>`;
  }

  private body(): TemplateResult {
    const t = this.t;
    const title = t("fwinfo.title");
    const alone = (card: TemplateResult) => html`<div class="cards">${card} ${this.links()}</div>`;
    const note = (key: string) =>
      alone(this.card(title, html`<div class="note">${t(key)}</div>`));
    if (this.failed) return note("fwinfo.failed");
    const info = this.info;
    if (!info) return note("fwinfo.loading");
    if (info.paused) return note("fwinfo.paused");

    const block = info.block;
    if (!block) {
      const control = info.control ?? 0;
      // 9xx and 9xxx are custom builds from before the identification block.
      const older =
        (control >= 900 && control <= 999) || (control >= 9000 && control <= 9998);
      return alone(
        this.card(
          title,
          older
            ? html`${this.line(t("fwinfo.version"), this.fmt.version(String(control)))}
                <div class="note">${t("fwinfo.older")}</div>`
            : html`<div class="note">${t("fwinfo.none")}</div>
                <div class="note">${t("fwinfo.risk")}</div>`,
        ),
      );
    }

    return html`
      <div class="cards">
      ${this.card(
        title,
        html`
          ${this.line(
            t("fwinfo.project"),
            info.project
              ? html`<a href=${info.project.url} target="_blank" rel="noopener noreferrer"
                  >${info.project.name}</a
                >`
              : t("fwinfo.unknown_project", { id: block.project }),
          )}
          ${this.line(t("fwinfo.build"), this.fmt.version(String(block.build)))}
          ${this.line(
            t("fwinfo.model"),
            MODELS[block.model] ?? block.model,
            !info.model_matches,
          )}
          ${this.line(t("fwinfo.stock_base"), block.stock_base)}
          ${info.model_matches
            ? nothing
            : html`<div class="note warn">${t("fwinfo.wrong_model")}</div>`}
          ${info.released === false && info.model_matches
            ? html`<div class="note warn">${t("fwinfo.locked")}</div>`
            : nothing}
          ${info.registers_enabled
            ? nothing
            : html`<div class="note warn">${t("fwinfo.enable")}</div>`}
        `,
      )}
      ${this.card(t("fwinfo.versions"), this.versions(info))} ${this.links()}
      </div>
      ${this.card(
        t("fwinfo.features"),
        html`<div class="features">${this.features(block.features)}</div>`,
      )}
    `;
  }

  private versions(info: Info): TemplateResult[] {
    const t = this.t;
    const rows = (info.versions ?? []).map((row) => {
      const shown =
        [...new Set(row.installed.map((v) => (v === null ? "?" : this.fmt.version(String(v)))))].join(
          ", ",
        ) || "?";
      const state =
        row.ok === false
          ? t("fwinfo.too_old", { min: this.fmt.version(String(row.minimum ?? "")) })
          : row.ok === null
            ? ""
            : "✓";
      return this.line(
        row.part.toUpperCase(),
        `${shown} ${state}`.trim(),
        row.ok === false,
      );
    });
    if (!info.listed) {
      rows.push(html`<div class="note">${t("fwinfo.unlisted")}</div>`);
    }
    return rows;
  }

  private features(bits: number[]): TemplateResult[] {
    return [...bits].sort((a, b) => Number(b === CLOUD_FREE) - Number(a === CLOUD_FREE)).map((bit) => {
      const tab = FEATURE_TABS[bit];
      return this.line(
        bit < KNOWN_FEATURES
          ? this.t(`fwinfo.feature.${bit}`)
          : this.t("fwinfo.feature.other", { bit }),
        tab && this.tabs.includes(tab)
          ? html`<button type="button" @click=${() => this.onOpen(tab)}>
              ${this.t(`tab.${tab}`)}
            </button>`
          : nothing,
      );
    });
  }

  private links() {
    const suffix = this.language.startsWith("de") ? ".de.md" : ".md";
    const link = (file: string, key: string) =>
      html`<li>
        <a href="${REPO}/${file}${suffix}" target="_blank" rel="noopener noreferrer"
          >${this.t(key)}</a
        >
      </li>`;
    return this.card(
      this.t("fwinfo.links"),
      html`<ul class="links">
        ${link("custom-firmware", "fwinfo.link_list")}
        ${link("custom-fw-interface", "fwinfo.link_guide")}
      </ul>`,
    );
  }
}
