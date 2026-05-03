/**
 * Design system palette — single source of truth for UI + data viz.
 * Primary: indigo/blue · Canvas: light #f8fafc / dark #0f172a · Accents: office / WFH / leave / holiday.
 */
export const DESIGN_SYSTEM = {
  canvas: {
    light: '#f8fafc',
    dark: '#0f172a',
  },
  surface: {
    light: '#ffffff',
    dark: '#1e293b',
  },
  primary: {
    DEFAULT: '#4f46e5',
    hover: '#4338ca',
    foreground: '#ffffff',
    /** Slightly brighter on dark chrome for contrast */
    onDark: '#6366f1',
  },
  text: {
    primaryLight: '#0f172a',
    mutedLight: '#64748b',
    primaryDark: '#f8fafc',
    mutedDark: '#94a3b8',
  },
  accent: {
    office: { fill: '#16a34a', stroke: '#15803d', fg: '#ffffff' },
    wfh: { fill: '#2563eb', stroke: '#1d4ed8', fg: '#ffffff' },
    leave: { fill: '#dc2626', stroke: '#b91c1c', fg: '#ffffff' },
    /** Work-entry type HOLIDAY (user day off) — not the same as company public holidays on the calendar. */
    holiday: { fill: '#f1f5f9', stroke: '#cbd5e1', fg: '#0f172a' },
  },
  /** Calendar month grid: floating cards, lavender weekends, peach public holidays. */
  calendar: {
    weekend: {
      /** Whole-day card wash (lavender) */
      cellWash: '#e8e4f5',
      /** Pill/badge on weekend days */
      pillFill: '#c4b5fd',
      pillStroke: '#8b5cf6',
      pillFg: '#4c1d95',
    },
    publicHoliday: {
      /** Whole-day card wash (peach) */
      cellWash: '#ffefd5',
      pillFill: '#fdba74',
      pillStroke: '#ea580c',
      pillFg: '#7c2d12',
    },
  },
} as const;
