export type WorkEntryType = 'OFFICE' | 'WFH' | 'LEAVE' | 'HOLIDAY';

export interface WorkEntry {
  id: number;
  date: string;
  type: WorkEntryType;
  leaveType: string | null;
  leaveCategory: string | null;
  notes: string | null;
}

export interface WorkEntryPayload {
  date: string;
  type: WorkEntryType;
  leaveType?: string | null;
  leaveCategory?: string | null;
  notes?: string | null;
}
