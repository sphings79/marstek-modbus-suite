/**
 * The typefaces the panel can be set in. All of them are the device's own, so
 * nothing has to be shipped or downloaded.
 */
export const FONTS = {
  technical: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
  standard: '"Helvetica Neue", Helvetica, Arial, Roboto, sans-serif',
  system: '-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif',
  /* SF Rounded exists on Apple devices only; elsewhere the system face. */
  rounded: 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif',
  verdana: 'Verdana, "DejaVu Sans", Geneva, sans-serif',
} as const;

export type FontId = keyof typeof FONTS;

export const FONT_IDS = Object.keys(FONTS) as FontId[];

export const DEFAULT_FONT: FontId = "standard";
