/**
 * The kit's line icons: paths on a 24px grid, drawn with stroke = currentColor.
 *
 * Base.astro puts every icon once in a hidden sprite (<symbol id="rm-i-<name>">) and Icon.astro
 * then only references it, so a page with hundreds of icons carries each path once. A page
 * rendered without Base gets the paths inline.
 */
export type IconName =
  | 'check'
  | 'lock'
  | 'play'
  | 'learn'
  | 'build'
  | 'study'
  | 'checkpoint'
  | 'flame'
  | 'clock'
  | 'calendar'
  | 'target'
  | 'arrow-right'
  | 'chevron-up'
  | 'chevron-right'
  | 'x'
  | 'link'
  | 'star'
  | 'flag'
  | 'layers'
  | 'sparkle'
  | 'trophy'
  | 'message'
  | 'circle'
  | 'half';
export const ICON_PATHS: Record<IconName, string> = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  learn:
    '<path d="M4 5.5h6a2 2 0 0 1 2 2V19a2 2 0 0 0-2-2H4z"/><path d="M20 5.5h-6a2 2 0 0 0-2 2V19a2 2 0 0 1 2-2h6z"/>',
  build: '<path d="M14.5 6.5l3 3"/><path d="M4 20l9-9"/><path d="M13 5l6 6-2.5 2.5-6-6z"/>',
  study:
    '<path d="M9 3.5h6"/><path d="M10 3.5v6L5 18a1.5 1.5 0 0 0 1.3 2.5h11.4A1.5 1.5 0 0 0 19 18l-5-8.5v-6"/><path d="M7.5 14h9"/>',
  checkpoint: '<path d="M12 3l9 9-9 9-9-9z"/>',
  flame:
    '<path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-3.6 2.7-5.6 3.8-8.8.6 1.8 1.7 2.8 2.7 3.3.3-2.4 1.5-4.6 3.3-6.3.4 3 4.2 5.6 4.2 10.4C19.5 18.1 16.5 21 12 21z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  target:
    '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'chevron-up': '<path d="M6 15l6-6 6 6"/>',
  'chevron-right': '<path d="M9 6l6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4.5h11l-2 4 2 4H5"/>',
  layers: '<path d="M12 3.5l9 5-9 5-9-5z"/><path d="M3 13.5l9 5 9-5"/>',
  sparkle:
    '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
  trophy:
    '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20.5h7M10 17h4"/>',
  message: '<path d="M4.5 5.5h15v10h-9l-4 3.5v-3.5h-2z"/>',
  circle: '<circle cx="12" cy="12" r="8"/>',
  half: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
};

export const iconId = (name: IconName) => `rm-i-${name}`;

/** The symbols for a page's sprite. */
export const iconSprite = () =>
  (Object.keys(ICON_PATHS) as IconName[])
    .map((n) => `<symbol id="${iconId(n)}" viewBox="0 0 24 24">${ICON_PATHS[n]}</symbol>`)
    .join('');

/** Set by Base.astro on each page it renders: the sprite is there, icons may reference it. */
export const SPRITE_LOCAL = 'rmIconSprite';
