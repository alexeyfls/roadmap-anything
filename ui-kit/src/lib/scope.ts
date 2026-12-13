/**
 * Every widget accepts `theme` to restyle just that widget (a dark board inside a light page),
 * plus `class` and `style` that land on its root element.
 */
export interface ThemeScope {
  preset?: 'precision' | 'board' | 'community' | 'playful';
  mode?: 'light' | 'dark';
  accent?: 'blue' | 'teal' | 'green' | 'amber' | 'coral' | 'ink';
  radius?: 'sharp' | 'soft' | 'round';
  density?: 'compact' | 'comfortable' | 'spacious';
  font?: 'inter' | 'nunito' | 'system' | 'mono';
  depth?: 'flat' | 'press';
}

export interface WidgetBase {
  theme?: ThemeScope;
  class?: string;
  style?: string;
}

export function scopeAttrs(theme?: ThemeScope): Record<string, string> {
  if (!theme) return {};
  const a: Record<string, string> = {};
  // A preset or mode makes this element a full theme scope; neutrals are re-set from the preset.
  if (theme.preset || theme.mode) a['data-rm-theme'] = theme.preset ?? 'board';
  if (theme.mode) a['data-rm-mode'] = theme.mode;
  if (theme.accent) a['data-rm-accent'] = theme.accent;
  if (theme.radius) a['data-rm-radius'] = theme.radius;
  if (theme.density) a['data-rm-density'] = theme.density;
  if (theme.font) a['data-rm-font'] = theme.font;
  if (theme.depth) a['data-rm-depth'] = theme.depth;
  return a;
}

export const fmtHours = (h: number) => (Number.isInteger(h) ? `${h} h` : `${h.toFixed(1)} h`);
