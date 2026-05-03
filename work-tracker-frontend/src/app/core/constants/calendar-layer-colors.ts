import { DESIGN_SYSTEM } from './design-system.colors';

const C = DESIGN_SYSTEM.calendar;

/** Weekend badge copy (no WE prefix). */
export const WEEKEND_EVENT_TITLE = 'Week Off';

/** Public holiday from list — chip shows the holiday name only (no PH prefix). */
export function publicHolidayEventTitle(holidayName: string): string {
  return holidayName;
}

export const CALENDAR_WEEKEND_BADGE = {
  backgroundColor: C.weekend.pillFill,
  borderColor: C.weekend.pillStroke,
  textColor: C.weekend.pillFg,
} as const;

export const CALENDAR_PUBLIC_HOLIDAY_BADGE = {
  backgroundColor: C.publicHoliday.pillFill,
  borderColor: C.publicHoliday.pillStroke,
  textColor: C.publicHoliday.pillFg,
} as const;
