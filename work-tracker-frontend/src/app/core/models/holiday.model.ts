export type HolidayType = 'NATIONAL' | 'FESTIVAL';

export type HolidayFlexibility = 'MANDATORY' | 'OPTIONAL';

export interface Holiday {
  id: number;
  date: string;
  name: string;
  type: HolidayType;
  flexibility: HolidayFlexibility;
}
