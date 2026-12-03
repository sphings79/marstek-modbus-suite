/**
 * Registers the icon set the sidebar entry uses.
 *
 * This is a separate, tiny bundle rather than part of the panel: the sidebar
 * icon has to exist before anyone opens the panel, so the panel's own bundle
 * would load far too late. The integration hands this file to
 * `frontend.add_extra_js_url`, which puts it on every page.
 *
 * Home Assistant looks up `marstek:<name>` by calling the function registered
 * here and expects a path in a 24x24 box.
 */

interface IconDefinition {
  path: string;
  viewBox?: string;
}

declare global {
  interface Window {
    customIconsets?: Record<
      string,
      (name: string) => Promise<IconDefinition> | IconDefinition
    >;
  }
}

/**
 * The project mark: five bars on one baseline, high-low-lowest-low-high.
 *
 * Read as a chart it is cell voltages, which is what this integration is for.
 * Read as a silhouette the tops trace an M. Both readings are true, and
 * neither borrows anyone's logo.
 */
const LOGO =
  "M1.2 3h3.2v18.5H1.2z " +
  "M5.8 10.5h3.2V21.5H5.8z " +
  "M10.4 15h3.2v6.5h-3.2z " +
  "M15 10.5h3.2V21.5H15z " +
  "M19.6 3h3.2v18.5h-3.2z";

const ICONS: Record<string, IconDefinition> = {
  logo: { path: LOGO },
};

window.customIconsets = window.customIconsets || {};
window.customIconsets["marstek"] = (name: string): IconDefinition =>
  // Unknown names fall back to the logo: a missing icon should still show
  // something recognisable rather than an empty square.
  ICONS[name] ?? ICONS.logo;

export {};
