import { WorkEntryType } from '../models/work-entry.model';
import { DESIGN_SYSTEM } from './design-system.colors';

const A = DESIGN_SYSTEM.accent;

/**
 * Calendar / chart event colors — must match DESIGN_SYSTEM.accent (no ad‑hoc hex).
 */
export const WORK_ENTRY_CALENDAR_COLORS: Record<
  WorkEntryType,
  { backgroundColor: string; borderColor: string; textColor: string }
> = {
  OFFICE: {
    backgroundColor: A.office.fill,
    borderColor: A.office.stroke,
    textColor: A.office.fg,
  },
  WFH: {
    backgroundColor: A.wfh.fill,
    borderColor: A.wfh.stroke,
    textColor: A.wfh.fg,
  },
  LEAVE: {
    backgroundColor: A.leave.fill,
    borderColor: A.leave.stroke,
    textColor: A.leave.fg,
  },
  HOLIDAY: {
    backgroundColor: A.holiday.fill,
    borderColor: A.holiday.stroke,
    textColor: A.holiday.fg,
  },
};

export function workEntryEventTooltip(
  type: WorkEntryType,
  leaveCategory: string | null,
  leaveType: string | null,
  notes: string | null,
): string {
  const parts: string[] = [type];
  if (leaveCategory?.trim()) {
    parts.push(leaveCategory.trim());
  }
  if (leaveType?.trim()) {
    parts.push(leaveType.trim());
  }
  if (notes?.trim()) {
    const n = notes.trim();
    parts.push(n.length > 120 ? `${n.slice(0, 117)}…` : n);
  }
  return parts.join(' — ');
}
