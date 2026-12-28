import { LitElement, html, css, nothing } from "lit";
import { FONTS } from "./fonts";
import { property, state } from "lit/decorators.js";
import {
  customElement,
  BUNDLE_VERSION,
  BUNDLE_LOADED_EVENT,
  latestBundleVersion,
} from "./define";
import { themeStyles, baseStyles } from "./styles";
import { findDevices, DeviceReader, CAPACITY_KEYS, type MarstekDevice } from "./entities";
import type { HassEntity } from "./types";
import { DeviceControls } from "./controls";
import { loadCatalogue, translate, type Strings } from "./localize";
import { Formatter } from "./format";
import { en } from "./locales/en";
import { formatClock, usesAmPm } from "./time";
import "./views/core";
import "./views/cells";
import "./views/packs";
import "./views/solar";
import "./views/energy";
import "./views/system";
import "./views/control";
import "./views/customfw";
import "./views/overview";
import "./views/settings";
import type { TabChoice } from "./views/settings";
import { applyScheme } from "./palettes";
import {
  loadShared,
  saveShared,
  loadLocal,
  saveLocal,
  clearLocal,
  DEFAULT_SETTINGS,
  DEFAULT_LOCAL,
  OVERVIEW_SLOTS,
  type PanelSettings,
  type LocalSettings,
} from "./settings";

type TabId =
  | "core"
  | "overview"
  | "cells"
  | "packs"
  | "solar"
  | "energy"
  | "control"
  | "system"
  | "customfw";

const TABS: TabId[] = ["core", "overview", "cells", "packs", "solar", "energy", "control", "system", "customfw"];

/**
 * A tab appears only when the battery has something to put in it. The Venus E
 * reports no MPPT inputs, so the solar tab would otherwise be an empty room.
 * The key named here is looked up in the registry list Home Assistant hands
 * the frontend, which leaves disabled entities out: disabling it takes the
 * tab away too.
 */
const TAB_REQUIRES: Partial<Record<TabId, string>> = {
  cells: "battery_1_max_cell_voltage",
  packs: "battery_soc_1",
  solar: "mppt1_power",
  control: "set_charge_power",
};

/**
 * Tabs a single-pack Venus E v3 gets for its one pack, although its pack
 * readings are disabled by default and the keys above do not exist there.
 * The views say which readings are missing instead of vanishing. The Venus E
 * v1/v2 serves no pack block and keeps without them.
 */
const SINGLE_PACK_TABS: TabId[] = ["cells", "packs"];

/** Remembering the selected battery is worth a line of storage: the panel is
 *  opened repeatedly, and re-picking the same one every time is friction. */
const STORAGE_DEVICE = "marstek-panel.device";

/** The tab last looked at, for the "resume where I was" start option. */
const STORAGE_TAB = "marstek-panel.tab";

/** The tabs that carry controls, and so the legend of their badges. */
const STORAGE_TABS: string[] = ["control", "solar", "packs", "system"];

@customElement("marstek-modbus-panel")
export class MarstekPanel extends LitElement {
  @property({ attribute: false }) hass!: import("./types").HomeAssistant;
  @property({ type: Boolean }) narrow = false;

  @state() private settings: PanelSettings = { ...DEFAULT_SETTINGS };
  @state() private local: LocalSettings = loadLocal();
  /** False once the shared store has answered; true when it never did. */
  @state() private settingsOffline = false;
  @state() private tab: TabId = "core";
  @state() private showSettings = false;
  @state() private strings: Strings = en;
  @state() private deviceId: string | null = readStoredDevice();
  /** Set once a newer bundle has been loaded into this window. */
  @state() private updateReady = false;

  private catalogueFor = "";
  private appearanceFor = "";
  private layoutFor = "";
  /** Guards against a second fetch while the first is still in flight. */
  private sharedRequested = false;
  private formatter = new Formatter("en");

  static styles = [
    themeStyles,
    baseStyles,
    css`
      :host {
        min-height: 100vh;
        background: var(--mk-bg);
      }

      /*
       * Scale and width.
       *
       * The scale is a zoom rather than a font size, so the gaps, tiles and
       * bars grow with the type instead of the text outgrowing its box - the
       * panel has 64 sizes in px across its views and components, and none of
       * them has to know about this.
       *
       * Zoom scales lengths too, which would make a 1440px limit measure 1584
       * real pixels at 110%. The limit arrives already divided by the zoom to
       * cancel that, so the width the user set stays the width they get.
       */
      .shell {
        zoom: var(--mk-zoom, 1);
        max-width: var(--mk-max-width, 1440px);
        margin: 0 auto;
        padding: 0 24px 40px;
      }

      header {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 15px 0 0;
        border-bottom: 1px solid var(--mk-line);
        position: sticky;
        top: 0;
        z-index: 5;
        background: var(--mk-bg);
        flex-wrap: wrap;
      }

      .brand {
        font-size: 16px;
        font-weight: 700;
        letter-spacing: -0.01em;
        padding-bottom: 14px;
      }
      .brand em {
        font-style: normal;
        color: var(--mk-accent);
      }

      /* The strip scrolls inside itself. Left to overflow, it drags the whole
         document sideways on a phone - every card moves when you meant to
         reach the next tab. */
      nav {
        display: flex;
        gap: 1px;
        max-width: 100%;
        overflow-x: auto;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      nav::-webkit-scrollbar {
        display: none;
      }
      /* A soft edge where the strip continues, so it is visible that there are
         more tabs than fit. Driven by the scroll position rather than left on
         permanently: a faded last tab you have already scrolled to reads as a
         rendering fault, not as an invitation. */
      nav[data-edge="right"] {
        mask-image: linear-gradient(to right, #000 calc(100% - 34px), transparent);
      }
      nav[data-edge="left"] {
        mask-image: linear-gradient(to left, #000 calc(100% - 34px), transparent);
      }
      nav[data-edge="both"] {
        mask-image: linear-gradient(
          to right,
          transparent,
          #000 34px calc(100% - 34px),
          transparent
        );
      }
      button.tab {
        flex: none;
        white-space: nowrap;
        font-family: var(--mk-mono);
        font-size: 13px;
        letter-spacing: 0.15em;
        padding: 9px 15px 13px;
        color: var(--mk-dim);
        background: none;
        border: 0;
        border-bottom: 2px solid transparent;
        cursor: pointer;
        transition: color 0.15s, background 0.15s;
      }
      button.tab:hover {
        color: var(--mk-fg-2);
        background: var(--mk-surface);
      }
      button.tab[aria-selected="true"] {
        color: var(--mk-accent);
        border-bottom-color: var(--mk-accent);
        background: var(--mk-accent-wash);
      }
      button.tab:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: -2px;
      }

      .status {
        margin-left: auto;
        display: flex;
        gap: 18px;
        align-items: center;
        padding-bottom: 14px;
        font-family: var(--mk-mono);
        font-size: 12.5px;
        color: var(--mk-dim);
        white-space: nowrap;
      }
      .led {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        margin-right: 6px;
        vertical-align: 1px;
        background: var(--mk-dim);
      }
      .led.on {
        background: var(--mk-ok);
      }
      .led.off {
        background: var(--mk-crit);
      }
      .led.warn {
        background: var(--mk-warn);
      }

      select {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        color: var(--mk-fg);
        background: var(--mk-surface);
        border: 1px solid var(--mk-line);
        padding: 4px 6px;
      }

      button.gear {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        color: var(--mk-dim);
        background: none;
        border: 1px solid transparent;
        cursor: pointer;
      }
      button.gear:hover {
        color: var(--mk-fg-2);
        border-color: var(--mk-line);
      }
      button.gear[aria-pressed="true"] {
        color: var(--mk-accent);
        border-color: var(--mk-accent);
        background: var(--mk-accent-wash);
      }
      button.gear:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
      button.gear svg {
        width: 17px;
        height: 17px;
        fill: currentColor;
      }

      main {
        padding-top: 20px;
      }

      /* A phone has neither the room to give away nor the pixels to zoom. */
      @media (max-width: 700px) {
        .shell {
          zoom: 1;
          max-width: none;
          padding: 0 12px 32px;
        }
        header {
          gap: 10px;
        }
        .status {
          margin-left: 0;
          flex-wrap: wrap;
          gap: 12px;
          white-space: normal;
        }
        button.tab {
          padding: 9px 11px 12px;
          letter-spacing: 0.1em;
        }
      }

      .storage-legend {
        margin-top: var(--mk-gap);
      }

      .calibrating {
        padding: 10px 13px;
        border: 1px solid var(--mk-warn);
        background: var(--mk-surface-2);
        margin-bottom: var(--mk-gap);
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-fg-2);
      }

      .update {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 12px;
        padding: 9px 13px;
        border: 1px solid var(--mk-accent);
        background: var(--mk-accent-wash);
        font-family: var(--mk-mono);
        font-size: 13px;
        color: var(--mk-fg);
      }
      .update button {
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 6px 12px;
        color: var(--mk-accent);
        background: var(--mk-inset);
        border: 1px solid var(--mk-accent);
        cursor: pointer;
      }
      .update button:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }

      .empty {
        margin-top: 80px;
        text-align: center;
        color: var(--mk-fg-2);
      }
      .empty h2 {
        font-size: 20px;
        font-weight: 600;
        margin: 0 0 8px;
        color: var(--mk-fg);
      }
      .empty p {
        margin: 0 auto;
        max-width: 46ch;
        font-size: 14px;
      }

      .todo {
        margin-top: 40px;
        text-align: center;
        font-family: var(--mk-mono);
        font-size: 13.5px;
        color: var(--mk-dim);
        letter-spacing: 0.1em;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.tab = this.startingTab();
    window.addEventListener(BUNDLE_LOADED_EVENT, this.onBundleLoaded);
    this.onBundleLoaded();
  }

  disconnectedCallback(): void {
    window.removeEventListener(BUNDLE_LOADED_EVENT, this.onBundleLoaded);
    super.disconnectedCallback();
  }

  /** This instance runs the code it was loaded with; a newer one needs a reload. */
  private onBundleLoaded = () => {
    this.updateReady = latestBundleVersion() !== BUNDLE_VERSION;
  };

  private updateNote() {
    if (!this.updateReady) return nothing;
    return html`
      <div class="update" role="status">
        <span>${this.t("update.available")}</span>
        <button @click=${() => location.reload()}>${this.t("update.reload")}</button>
      </div>
    `;
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    this.applyLayout();
    if (!this.hass) return;
    this.loadShared();
    if (!changed.has("hass") && !changed.has("settings")) return;

    this.applyAppearance();

    const language = this.hass.language || "en";
    const digits = this.settings.extraDigits ? 1 : 0;
    const amPm = usesAmPm(this.hass);
    if (
      language !== this.catalogueFor ||
      this.formatter.extraDigits !== digits ||
      this.formatter.amPm !== amPm
    ) {
      this.formatter = new Formatter(language, digits, amPm);
    }
    if (language !== this.catalogueFor) {
      this.catalogueFor = language;
      void loadCatalogue(language).then((strings) => {
        // Ignore a catalogue that arrives after another language was selected.
        if (this.catalogueFor === language) this.strings = strings;
      });
    }
  }

  /**
   * Put the chosen light/dark and colour scheme on the host.
   *
   * Both end up as inherited custom properties, so this is the only element in
   * the panel that has to know about either. Repeating the work on every hass
   * update would rewrite nineteen properties several times a second, hence the
   * signature check.
   */
  private applyAppearance(): void {
    const mode = this.settings.mode;
    const light =
      mode === "auto" ? !this.hass.themes?.darkMode : mode === "light";

    const signature = `${this.settings.scheme}/${light}/${this.settings.font}`;
    if (signature === this.appearanceFor) return;
    this.appearanceFor = signature;

    this.toggleAttribute("light", light);
    applyScheme(this, this.settings.scheme, light);
    this.style.setProperty("--mk-font", FONTS[this.settings.font]);
  }

  /**
   * Put the scale and width on the host as custom properties.
   *
   * Signature-guarded like the appearance: `willUpdate` runs on every hass
   * update, several times a second, and neither value changes that often.
   */
  private applyLayout(): void {
    const { fontScale, maxWidth } = this.local;
    const signature = `${fontScale}/${maxWidth}`;
    if (signature === this.layoutFor) return;
    this.layoutFor = signature;

    const zoom = fontScale / 100;
    this.style.setProperty("--mk-zoom", String(zoom));
    // Full width has no limit to undo the zoom on. Dividing there - or letting
    // a percentage through, which the zoom has already converted - would shrink
    // the shell by exactly the amount the scale was raised by.
    this.style.setProperty(
      "--mk-max-width",
      maxWidth === "full" ? "none" : `${maxWidth / zoom}px`,
    );
  }

  /**
   * Fetch the shared settings once, on the first render that has a connection.
   *
   * The panel draws with the defaults until they arrive. That is a frame or
   * two of the wrong colour scheme, which is better than blocking the whole
   * panel on a websocket round trip.
   */
  private loadShared(): void {
    if (this.sharedRequested) return;
    this.sharedRequested = true;

    void loadShared(this.hass).then((settings) => {
      if (settings === null) {
        this.settingsOffline = true;
        return;
      }
      this.settings = settings;
      this.tab = this.startingTab();
      this.applyStartDevice();
    });
  }

  /**
   * Open on the battery the user fixed, when they fixed one. With "last" the
   * browser's remembered choice stands, as before. A battery that is gone
   * from the list is ignored rather than leaving the panel on nothing.
   */
  private applyStartDevice(): void {
    const wanted = this.settings.startDevice;
    if (wanted === "last") return;
    if (this.devices.some((d) => d.deviceId === wanted)) this.deviceId = wanted;
  }

  /** Where the panel opens: a fixed tab, or the one it was left on. */
  private startingTab(): TabId {
    const wanted =
      this.settings.startTab === "last" ? readStoredTab() : this.settings.startTab;
    return TABS.includes(wanted as TabId) ? (wanted as TabId) : "core";
  }

  private update_(patch: Partial<PanelSettings>): void {
    this.settings = { ...this.settings, ...patch };
    void saveShared(this.hass, this.settings);
  }

  private updateLocal(patch: Partial<LocalSettings>): void {
    this.local = { ...this.local, ...patch };
    saveLocal(this.local);
  }

  private resetSettings(): void {
    this.settings = { ...DEFAULT_SETTINGS };
    void saveShared(this.hass, this.settings);
    clearLocal();
    this.local = { ...DEFAULT_LOCAL };
  }

  private openTab(id: TabId): void {
    this.tab = id;
    this.showSettings = false;
    try {
      localStorage.setItem(STORAGE_TAB, id);
    } catch {
      // See selectDevice: remembering is a convenience, not a requirement.
    }
  }

  protected updated(): void {
    this.markTabEdges();
  }

  /**
   * Which side of the tab strip still has tabs behind it.
   *
   * Read after every render because the number of tabs changes with the
   * battery, and on scroll and resize because neither is a render.
   */
  private markTabEdges = () => {
    const nav = this.renderRoot.querySelector<HTMLElement>("nav");
    if (!nav) return;
    if (!nav.dataset.bound) {
      nav.dataset.bound = "1";
      nav.addEventListener("scroll", this.markTabEdges, { passive: true });
      new ResizeObserver(this.markTabEdges).observe(nav);
    }
    // A fractional scrollWidth on a zoomed display would otherwise leave the
    // fade on for good.
    const left = nav.scrollLeft > 1;
    const right = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 1;
    nav.dataset.edge = left && right ? "both" : left ? "left" : right ? "right" : "none";
  };

  private t = (key: string, values?: Record<string, string | number>): string =>
    translate(this.strings, key, values);

  private selectDevice(deviceId: string) {
    this.deviceId = deviceId;
    try {
      localStorage.setItem(STORAGE_DEVICE, deviceId);
    } catch {
      // Private windows and blocked site data throw here; remembering the
      // choice is a convenience, not a requirement.
    }
  }

  /** Tabs this battery can fill, minus the ones the user chose to hide. */
  private tabsFor(reader: DeviceReader): TabId[] {
    return TABS.filter(
      (id) =>
        this.supports(reader, id) &&
        (id === "core" || !this.settings.hiddenTabs.includes(id)),
    );
  }

  private supports(reader: DeviceReader, id: TabId): boolean {
    // The overview compares batteries, so it needs more than one.
    if (id === "overview") return this.devices.length > 1;
    const key = TAB_REQUIRES[id];
    if (!key || reader.entityId(key) !== undefined) return true;
    return SINGLE_PACK_TABS.includes(id) && reader.isSinglePack() && !reader.isLegacyE();
  }

  /** Every tab, with whether the battery can fill it, for the settings list. */
  private tabChoices(reader: DeviceReader): TabChoice[] {
    return TABS.map((id) => ({
      id,
      label: this.t(`tab.${id}`),
      available: this.supports(reader, id),
    }));
  }

  private get devices(): MarstekDevice[] {
    return this.hass ? findDevices(this.hass) : [];
  }

  private get device(): MarstekDevice | null {
    const devices = this.devices;
    if (!devices.length) return null;
    return devices.find((d) => d.deviceId === this.deviceId) ?? devices[0];
  }

  render() {
    if (!this.hass) return nothing;

    const device = this.device;
    if (!device) {
      return html`
        <div class="shell">
          <div class="empty">
            <h2>${this.t("empty.no_device")}</h2>
            <p>${this.t("empty.no_device_hint")}</p>
          </div>
        </div>
      `;
    }

    const reader = new DeviceReader(this.hass, device);
    const tabs = this.tabsFor(reader);
    // Switching to a battery without, say, MPPT inputs must not leave the
    // panel pointing at a tab that is no longer there.
    const active = tabs.includes(this.tab) ? this.tab : tabs[0];

    return html`
      <div class="shell">
        ${this.updateNote()}
        <header>
          <div class="brand">
            ${/^marstek/i.test(device.name)
              ? html`<em>${device.name}</em>`
              : html`MARSTEK <em>${device.name}</em>`}
          </div>
          <nav role="tablist" aria-label="Marstek Venus">
            ${tabs.map(
              (id) => html`
                <button
                  class="tab"
                  role="tab"
                  aria-selected=${!this.showSettings && active === id}
                  @click=${() => this.openTab(id)}
                  @keydown=${(e: KeyboardEvent) => this.onTabKey(e, id, tabs)}
                >
                  ${this.t(`tab.${id}`)}
                </button>
              `,
            )}
          </nav>
          ${this.statusBar(reader)}
        </header>

        <main>
          ${reader.calibrating()
            ? html`<div class="calibrating" role="status">${this.t("panel.calibrating")}</div>`
            : nothing}
          ${this.showSettings
            ? html`<mk-view-settings
                .settings=${this.settings}
                .local=${this.local}
                .offline=${this.settingsOffline}
                .onChangeLocal=${(patch: Partial<LocalSettings>) =>
                  this.updateLocal(patch)}
                .tabs=${this.tabChoices(reader)}
                .devices=${this.devices.map((d) => ({ id: d.deviceId, name: d.name }))}
                .t=${this.t}
                .onChange=${(patch: Partial<PanelSettings>) => this.update_(patch)}
                .onReset=${() => this.resetSettings()}
                ?light=${this.hasAttribute("light")}
              ></mk-view-settings>`
            : this.renderTab(reader, active)}
          ${!this.showSettings &&
          STORAGE_TABS.includes(active) &&
          reader.has("max_charge_power") &&
          reader.attr("max_charge_power", "write_storage", "")
            ? html`<div class="note storage-legend">${this.t("storage.legend")}</div>`
            : nothing}
        </main>
      </div>
    `;
  }

  private onTabKey(event: KeyboardEvent, id: TabId, tabs: TabId[]) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = tabs[(tabs.indexOf(id) + step + tabs.length) % tabs.length];
    this.tab = next;
    const buttons = this.renderRoot.querySelectorAll<HTMLButtonElement>("button.tab");
    buttons[tabs.indexOf(next)]?.focus();
  }

  private statusBar(reader: DeviceReader) {
    const devices = this.devices;
    const selected = this.device?.deviceId;
    const link = this.link(reader);
    // Every register keeps its last value through a dropout, so with the link
    // down the rest of this bar is history, not status. Say so instead of
    // presenting it as current.
    const live = link.led === "on" || link.led === "warn";

    return html`
      <div class="status">
        ${devices.length > 1
          ? html`
              <select
                aria-label=${this.t("common.device")}
                @change=${(e: Event) =>
                  this.selectDevice((e.target as HTMLSelectElement).value)}
              >
                ${devices.map(
                  (d) => html`
                    <option value=${d.deviceId} ?selected=${d.deviceId === selected}>
                      ${d.name}
                    </option>
                  `,
                )}
              </select>
            `
          : nothing}
        <span title=${link.detail || nothing}>
          <i class="led ${link.led}"></i>
          ${link.label}
        </span>
        ${live && reader.inverterState(this.t)
          ? html`<span>${reader.inverterState(this.t)}</span>`
          : nothing}
        <button
          class="gear"
          aria-pressed=${this.showSettings}
          title=${this.t("settings.title")}
          aria-label=${this.t("settings.title")}
          @click=${() => (this.showSettings = !this.showSettings)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Zm7.43-2.53c.04-.32.07-.64.07-.97s-.03-.66-.07-.98l2.11-1.63a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1a7.3 7.3 0 0 0-1.69-.98l-.38-2.65a.49.49 0 0 0-.49-.42h-4a.49.49 0 0 0-.49.42l-.38 2.65c-.61.25-1.17.58-1.69.98l-2.49-1a.5.5 0 0 0-.61.22l-2 3.46a.5.5 0 0 0 .12.64l2.11 1.63c-.04.32-.07.65-.07.98s.03.65.07.97L2.46 14.6a.5.5 0 0 0-.12.64l2 3.46c.13.23.4.31.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.58 1.69-.98l2.49 1c.22.09.49 0 .61-.22l2-3.46a.5.5 0 0 0-.12-.64l-2.11-1.63Z"
            />
          </svg>
        </button>
      </div>
    `;
  }

  /**
   * The state of the Modbus link, taken from the connection entity.
   *
   * Not from whether a reading is there: the coordinator hands out its last
   * values through a dropout, so a present measurement says only that the link
   * worked at some point. A battery switched off for the winter would sit here
   * green until Home Assistant restarts.
   */
  private link(reader: DeviceReader): { led: string; label: string; detail: string } {
    const entity = reader.rawState("modbus_connection");

    // Installations from before the connection entity, and anyone who disabled
    // it, keep what the panel showed until now rather than being told about an
    // outage the panel has no way of seeing.
    if (!entity || entity.state === "unavailable" || entity.state === "unknown") {
      return {
        led: reader.has("battery_soc") ? "on" : "off",
        label: this.t("status.modbus"),
        detail: "",
      };
    }

    // The attribute carries the third case the on/off state cannot: a link that
    // answers but lost registers to timeouts in the last cycle.
    const health = String(
      entity.attributes.health ?? (entity.state === "on" ? "ok" : "offline"),
    );

    // Paused is not a fault, so it does not get a fault's colour. The base
    // class leaves the light grey.
    if (health === "paused") {
      return {
        led: "",
        label: this.t("status.modbus_paused"),
        detail: this.t("status.modbus_paused_hint"),
      };
    }

    if (health === "offline") {
      const since = this.lastRead(entity);
      return {
        led: "off",
        label: since
          ? this.t("status.modbus_offline_since", { time: since })
          : this.t("status.modbus_offline"),
        detail: this.t("status.modbus_offline_hint"),
      };
    }

    return {
      led: health === "degraded" ? "warn" : "on",
      label: this.t("status.modbus"),
      detail: health === "degraded" ? this.t("status.modbus_degraded") : "",
    };
  }

  /**
   * When the last answer arrived, as a clock time rather than an age: while the
   * link is down nothing updates the attribute, and a counted age would freeze
   * at the value it had the moment the panel last rendered.
   */
  private lastRead(entity: HassEntity): string {
    const iso = entity.attributes.last_successful_read;
    if (typeof iso !== "string") return "";
    const at = new Date(iso);
    if (Number.isNaN(at.getTime())) return "";
    return formatClock(at.getHours() * 100 + at.getMinutes(), this.formatter.amPm);
  }

  /**
   * The configured discharge floor, recovered from the two energy sensors
   * rather than read from the options: usable energy is what sits above the
   * floor, so the difference against stored energy is the floor itself. Saves
   * a websocket round trip for a number the device already implies.
   */
  private floorPercent(reader: DeviceReader): number | null {
    const stored = reader.num("stored_energy");
    const usable = reader.num("usable_energy");
    const capacity = reader.numFirst(CAPACITY_KEYS);
    if (stored === null || usable === null || !capacity) return null;
    const floor = ((stored - usable) / capacity) * 100;
    return floor >= 0 && floor <= 100 ? floor : null;
  }

  /**
   * The batteries of the compact overview: the ones the user placed, in their
   * order, and every battery (up to the grid's size) when none was placed.
   */
  private overviewReaders(): DeviceReader[] {
    const all = this.devices;
    const placed = this.settings.overviewSlots
      .map((id) => all.find((d) => d.deviceId === id))
      .filter((d): d is MarstekDevice => d !== undefined)
      .filter((d, i, list) => list.indexOf(d) === i);
    const chosen = placed.length ? placed : all.slice(0, OVERVIEW_SLOTS);
    return chosen.map((d) => new DeviceReader(this.hass, d));
  }

  private renderTab(reader: DeviceReader, active: TabId) {
    const shared = {
      reader,
      fmt: this.formatter,
      t: this.t,
    };

    switch (active) {
      case "overview":
        return html`<mk-view-overview
          .readers=${this.overviewReaders()}
          .fmt=${shared.fmt}
          .t=${shared.t}
          .onOpen=${(deviceId: string) => {
            this.selectDevice(deviceId);
            this.openTab("core");
          }}
        ></mk-view-overview>`;
      case "cells":
        return html`<mk-view-cells
          .reader=${shared.reader}
          .fmt=${shared.fmt}
          .t=${shared.t}
        ></mk-view-cells>`;
      case "packs":
        return html`<mk-view-packs
          .reader=${shared.reader}
          .fmt=${shared.fmt}
          .t=${shared.t}
          .controls=${new DeviceControls(this.hass, reader)}
          .floor=${this.floorPercent(reader)}
          .spreadWarn=${this.settings.spreadWarn}
          .spreadCrit=${this.settings.spreadCrit}
        ></mk-view-packs>`;
      case "solar":
        return html`<mk-view-solar
          .reader=${shared.reader}
          .fmt=${shared.fmt}
          .t=${shared.t}
          .controls=${new DeviceControls(this.hass, reader)}
        ></mk-view-solar>`;
      case "energy":
        return html`<mk-view-energy
          .reader=${shared.reader}
          .fmt=${shared.fmt}
          .t=${shared.t}
          .controls=${new DeviceControls(this.hass, reader)}
        ></mk-view-energy>`;
      case "control":
        return html`<mk-view-control
          .reader=${shared.reader}
          .fmt=${shared.fmt}
          .t=${shared.t}
          .controls=${new DeviceControls(this.hass, reader)}
        ></mk-view-control>`;
      case "customfw":
        return html`<mk-view-customfw
          .reader=${shared.reader}
          .fmt=${shared.fmt}
          .t=${shared.t}
          .hass=${this.hass}
          .deviceId=${this.device?.deviceId ?? ""}
          .language=${this.hass.language || "en"}
          .tabs=${this.tabsFor(reader)}
          .onOpen=${(tab: TabId) => this.openTab(tab)}
          .onHide=${() => {
            this.update_({
              hiddenTabs: [...this.settings.hiddenTabs.filter((id) => id !== "customfw"), "customfw"],
            });
            this.openTab("core");
          }}
        ></mk-view-customfw>`;
      case "system":
        return html`<mk-view-system
          .reader=${shared.reader}
          .fmt=${shared.fmt}
          .t=${shared.t}
          .controls=${new DeviceControls(this.hass, reader)}
        ></mk-view-system>`;
      default:
        return html`<mk-view-core
          .reader=${shared.reader}
          .fmt=${shared.fmt}
          .t=${shared.t}
        ></mk-view-core>`;
    }
  }
}

function readStoredTab(): string | null {
  try {
    return localStorage.getItem(STORAGE_TAB);
  } catch {
    return null;
  }
}

function readStoredDevice(): string | null {
  try {
    return localStorage.getItem(STORAGE_DEVICE);
  } catch {
    return null;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "marstek-modbus-panel": MarstekPanel;
  }
}
