export interface MonthlyLeave {
  month: number;
  leaveCount: number;
}

export interface Distribution {
  office: number;
  wfh: number;
  leave: number;
}

export interface LeaveBucket {
  code: string;
  label: string;
  shortLabel: string;
  quota: number;
  consumed: number;
  available: number;
}

export interface DailyHours {
  date: string;
  hours: number;
}

export interface DashboardSummary {
  totalLeaves: number;
  remainingLeaves: number;
  leaveQuotaTotal: number;
  wfhDays: number;
  officeDays: number;
  /** Sat/Sun from 1 Jan through today */
  weekendDaysYearToDate?: number;
  /** Sat/Sun from tomorrow through 31 Dec */
  weekendDaysRemainingInYear?: number;
  monthlyBreakdown: MonthlyLeave[];
  distribution: Distribution;
  leaveBreakdown: LeaveBucket[];
  workingHoursLast7Days: DailyHours[];
}
