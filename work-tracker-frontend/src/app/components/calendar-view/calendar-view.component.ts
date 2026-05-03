import { Component, computed, input, output, viewChild } from '@angular/core';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventInput } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Holiday } from '../../core/models/holiday.model';
import { WorkEntry, WorkEntryType } from '../../core/models/work-entry.model';
import {
  CALENDAR_PUBLIC_HOLIDAY_BADGE,
  CALENDAR_WEEKEND_BADGE,
  publicHolidayEventTitle,
  WEEKEND_EVENT_TITLE,
} from '../../core/constants/calendar-layer-colors';
import {
  WORK_ENTRY_CALENDAR_COLORS,
  workEntryEventTooltip,
} from '../../core/constants/work-entry-calendar-colors';

export const CALENDAR_EVENT_KIND = {
  weekend: 'weekend',
  publicHoliday: 'public-holiday',
  workEntry: 'work-entry',
  /** Mon–Fri with no saved entry — shown as Office until the user adds/changes the day */
  defaultOffice: 'default-office',
} as const;

function formatLocalYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** FullCalendar `select` end is exclusive — emit one ISO date per day in the range. */
function expandSelectToDateStrings(start: Date, endExclusive: Date): string[] {
  const out: string[] = [];
  const c = startOfLocalDay(new Date(start));
  const end = startOfLocalDay(new Date(endExclusive));
  while (c.getTime() < end.getTime()) {
    out.push(formatLocalYmd(c));
    c.setDate(c.getDate() + 1);
  }
  return out;
}

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * One “Week Off” pill per Sat/Sun (skip dates that are public holidays — cell is PH-styled).
 */
const DEFAULT_OFFICE_TITLE = 'Office';

/**
 * Mon–Fri that are not public holidays and have no work entry: show as Office (implicit).
 * Saving from the entry dialog persists OFFICE (or another type) to the API.
 */
function defaultOfficeBadgeEvents(
  rangeStart: Date,
  rangeEnd: Date,
  holidayDates: ReadonlySet<string>,
  entryDates: ReadonlySet<string>,
): EventInput[] {
  const out: EventInput[] = [];
  const cursor = startOfLocalDay(new Date(rangeStart));
  const endExclusive = startOfLocalDay(new Date(rangeEnd));
  const colors = WORK_ENTRY_CALENDAR_COLORS.OFFICE;
  while (cursor.getTime() < endExclusive.getTime()) {
    const dow = cursor.getDay();
    const iso = formatLocalYmd(cursor);
    const isWeekday = dow >= 1 && dow <= 5;
    if (isWeekday && !holidayDates.has(iso) && !entryDates.has(iso)) {
      out.push({
        id: `default-office-${iso}`,
        title: DEFAULT_OFFICE_TITLE,
        start: iso,
        allDay: true,
        display: 'block',
        backgroundColor: colors.backgroundColor,
        borderColor: colors.borderColor,
        textColor: colors.textColor,
        classNames: ['calendar-pill', 'calendar-work-pill'],
        extendedProps: { kind: CALENDAR_EVENT_KIND.defaultOffice },
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

function weekendBadgeEvents(
  rangeStart: Date,
  rangeEnd: Date,
  holidayDates: ReadonlySet<string>,
): EventInput[] {
  const out: EventInput[] = [];
  const cursor = startOfLocalDay(rangeStart);
  const endExclusive = startOfLocalDay(rangeEnd);
  while (cursor.getTime() < endExclusive.getTime()) {
    const dow = cursor.getDay();
    const iso = formatLocalYmd(cursor);
    if ((dow === 0 || dow === 6) && !holidayDates.has(iso)) {
      out.push({
        id: `weekend-${iso}`,
        title: WEEKEND_EVENT_TITLE,
        start: iso,
        allDay: true,
        display: 'block',
        backgroundColor: CALENDAR_WEEKEND_BADGE.backgroundColor,
        borderColor: CALENDAR_WEEKEND_BADGE.borderColor,
        textColor: CALENDAR_WEEKEND_BADGE.textColor,
        classNames: ['calendar-pill', 'calendar-weekend-pill'],
        extendedProps: { kind: CALENDAR_EVENT_KIND.weekend },
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

function toWorkEntryEvent(e: WorkEntry): EventInput {
  const { backgroundColor, borderColor, textColor } = WORK_ENTRY_CALENDAR_COLORS[e.type];
  const leaveBits = [e.leaveCategory, e.leaveType].filter(Boolean).join(' · ');
  const title = e.type + (leaveBits ? ` · ${leaveBits}` : '');
  return {
    id: String(e.id),
    title,
    start: e.date,
    allDay: true,
    backgroundColor,
    borderColor,
    textColor,
    display: 'block',
    classNames: ['calendar-pill', 'calendar-work-pill'],
    extendedProps: {
      kind: CALENDAR_EVENT_KIND.workEntry,
      entryType: e.type as WorkEntryType,
      notes: e.notes,
      leaveType: e.leaveType,
      leaveCategory: e.leaveCategory,
    },
  };
}

function toPublicHolidayEvent(h: Holiday): EventInput {
  return {
    id: `holiday-${h.id}`,
    title: publicHolidayEventTitle(h.name),
    start: h.date,
    allDay: true,
    display: 'block',
    backgroundColor: CALENDAR_PUBLIC_HOLIDAY_BADGE.backgroundColor,
    borderColor: CALENDAR_PUBLIC_HOLIDAY_BADGE.borderColor,
    textColor: CALENDAR_PUBLIC_HOLIDAY_BADGE.textColor,
    classNames: ['calendar-pill', 'calendar-ph-pill'],
    extendedProps: {
      kind: CALENDAR_EVENT_KIND.publicHoliday,
      holidayName: h.name,
      holidayType: h.type,
      flexibility: h.flexibility,
    },
  };
}

@Component({
  selector: 'app-calendar-view',
  standalone: true,
  imports: [FullCalendarModule],
  template: `
    <div
      class="calendar-shell flex min-h-0 max-h-full w-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950 shadow-md transition-shadow duration-300"
    >
      <div
        class="calendar-inner flex min-h-0 w-full min-w-0 flex-1 flex-col px-0.5 py-0.5 sm:px-1 sm:py-1"
      >
        <full-calendar
          #calendar
          class="fc-card-month block h-full min-h-0 w-full min-w-0 flex-1"
          [options]="calendarOptions()"
        />
      </div>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex: 1 1 0;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
    }

    /* —— FullCalendar fills remaining viewport; expandRows divides row height —— */
    :host ::ng-deep .fc {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 0;
      --fc-border-color: transparent;
      --fc-page-bg-color: transparent;
      --fc-neutral-bg-color: transparent;
      --fc-today-bg-color: transparent;
    }

    :host ::ng-deep .fc .fc-view-harness {
      flex: 1 1 auto;
      min-height: 0;
    }

    :host ::ng-deep .fc .fc-scrollgrid,
    :host ::ng-deep .fc .fc-scrollgrid table {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box;
    }

    :host ::ng-deep .fc .fc-scrollgrid {
      height: 100%;
    }

    :host ::ng-deep .fc .fc-scrollgrid-section-body > td {
      border: none;
    }

    /**
     * Large horizontal border-spacing widens the table past 100% → last column clips / horizontal scroll.
     * table-layout: fixed keeps 7 equal columns inside the card.
     */
    :host ::ng-deep .fc .fc-scrollgrid-sync-table {
      border-collapse: separate;
      border-spacing: 2px 1px;
      table-layout: fixed;
    }

    @media (min-width: 640px) {
      :host ::ng-deep .fc .fc-scrollgrid-sync-table {
        border-spacing: 3px 1px;
      }
    }

    @media (min-width: 1024px) {
      :host ::ng-deep .fc .fc-scrollgrid-sync-table {
        border-spacing: 3px 2px;
      }
    }

    :host ::ng-deep .fc-theme-standard td,
    :host ::ng-deep .fc-theme-standard th {
      border: none;
    }

    :host ::ng-deep .fc .fc-col-header-cell {
      background: transparent;
      font-weight: 600;
      font-size: 0.58rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #64748b;
      padding: 0.05rem 0.1rem 0.05rem;
      vertical-align: middle;
    }

    :host-context(.dark) ::ng-deep .fc .fc-col-header-cell {
      color: #94a3b8;
    }

    /* —— Toolbar: title then rounded controls —— */
    :host ::ng-deep .fc .fc-toolbar.fc-header-toolbar {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.2rem;
      margin-bottom: 0.15rem !important;
      padding: 0 1px;
      flex-shrink: 0;
    }

    :host ::ng-deep .fc .fc-toolbar-chunk {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }

    :host ::ng-deep .fc .fc-toolbar-title {
      font-size: clamp(0.9rem, 2vw, 1.15rem);
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #0f172a;
      line-height: 1.1;
    }

    :host-context(.dark) ::ng-deep .fc .fc-toolbar-title {
      color: #f8fafc;
    }

    :host ::ng-deep .fc .fc-button {
      border-radius: 9999px;
      font-weight: 500;
      font-size: 0.75rem;
      padding: 0.25rem 0.65rem;
      line-height: 1.2;
      text-transform: none;
      box-shadow: none;
    }

    :host ::ng-deep .fc .fc-button-primary {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      color: #475569;
    }

    :host ::ng-deep .fc .fc-button-primary:hover {
      background: #f8fafc;
      border-color: #cbd5e1;
      color: #334155;
    }

    :host ::ng-deep .fc .fc-button-primary:not(:disabled):active,
    :host ::ng-deep .fc .fc-button-primary:not(:disabled).fc-button-active {
      background: #f1f5f9;
      border-color: #94a3b8;
      color: #0f172a;
    }

    :host-context(.dark) ::ng-deep .fc .fc-button-primary {
      background: #1e293b;
      border-color: #334155;
      color: #e2e8f0;
    }

    :host-context(.dark) ::ng-deep .fc .fc-button-primary:hover {
      background: #334155;
    }

    /* —— Floating day cards (overflow visible so pills aren’t clipped when rows are tight) —— */
    :host ::ng-deep .fc .fc-daygrid-day {
      position: relative;
      background: #ffffff;
      border-radius: 10px;
      box-shadow: 0 1px 2px rgb(15 23 42 / 0.06), 0 1px 3px rgb(15 23 42 / 0.08);
      overflow: visible;
      cursor: pointer;
      transition:
        box-shadow 0.18s ease,
        transform 0.18s ease,
        outline-color 0.18s ease;
      outline: 1px solid transparent;
      outline-offset: -1px;
    }

    :host ::ng-deep .fc .fc-daygrid-day:hover {
      z-index: 2;
      box-shadow:
        0 6px 16px rgb(15 23 42 / 0.1),
        0 2px 6px rgb(15 23 42 / 0.06);
      transform: translateY(-1px);
      outline-color: rgb(99 102 241 / 0.35);
    }

    :host-context(.dark) ::ng-deep .fc .fc-daygrid-day {
      background: #1e293b;
      box-shadow: 0 1px 3px rgb(0 0 0 / 0.35);
    }

    :host-context(.dark) ::ng-deep .fc .fc-daygrid-day:hover {
      box-shadow:
        0 8px 22px rgb(0 0 0 / 0.45),
        0 2px 8px rgb(0 0 0 / 0.3);
      outline-color: rgb(129 140 248 / 0.45);
    }

    /* Today: strong ring + labeled chip so it reads clearly in the month grid */
    :host ::ng-deep .fc .fc-daygrid-day.fc-day-today {
      z-index: 1;
      box-shadow:
        0 0 0 2px #6366f1,
        0 0 0 5px rgb(99 102 241 / 0.22),
        0 2px 8px rgb(15 23 42 / 0.1);
    }

    :host ::ng-deep .fc .fc-daygrid-day.fc-day-today:hover {
      z-index: 2;
      box-shadow:
        0 0 0 2px #4f46e5,
        0 0 0 5px rgb(99 102 241 / 0.3),
        0 8px 20px rgb(15 23 42 / 0.12);
    }

    :host-context(.dark) ::ng-deep .fc .fc-daygrid-day.fc-day-today {
      box-shadow:
        0 0 0 2px #818cf8,
        0 0 0 5px rgb(129 140 248 / 0.28),
        0 2px 10px rgb(0 0 0 / 0.35);
    }

    :host-context(.dark) ::ng-deep .fc .fc-daygrid-day.fc-day-today:hover {
      box-shadow:
        0 0 0 2px #a5b4fc,
        0 0 0 5px rgb(165 180 252 / 0.35),
        0 10px 24px rgb(0 0 0 / 0.45);
    }

    :host ::ng-deep .fc .fc-daygrid-day.fc-day-today .fc-daygrid-day-number {
      background: rgb(99 102 241 / 0.18);
      color: #3730a3;
      font-weight: 800;
      border-radius: 9999px;
      min-width: 1.35rem;
      text-align: center;
    }

    :host-context(.dark) ::ng-deep .fc .fc-daygrid-day.fc-day-today .fc-daygrid-day-number {
      background: rgb(129 140 248 / 0.35);
      color: #eef2ff;
    }

    :host ::ng-deep .fc .fc-daygrid-day.fc-calendar-weekend-cell:not(.fc-calendar-holiday-cell) {
      background: #e8e4f5;
    }

    :host-context(.dark) ::ng-deep .fc .fc-daygrid-day.fc-calendar-weekend-cell:not(.fc-calendar-holiday-cell) {
      background: rgb(76 29 149 / 0.25);
    }

    :host ::ng-deep .fc .fc-daygrid-day.fc-calendar-holiday-cell {
      background: #ffefd5;
    }

    :host-context(.dark) ::ng-deep .fc .fc-daygrid-day.fc-calendar-holiday-cell {
      background: rgb(154 52 18 / 0.28);
    }

    :host ::ng-deep .fc .fc-daygrid-day-top {
      flex-direction: row;
      justify-content: flex-end;
      padding: 0.1rem 0.2rem 0;
    }

    :host ::ng-deep .fc .fc-daygrid-day-number {
      font-weight: 600;
      font-size: 0.6875rem;
      color: #334155;
      padding: 0.15rem 0.35rem;
      border-radius: 6px;
    }

    :host-context(.dark) ::ng-deep .fc .fc-daygrid-day-number {
      color: #e2e8f0;
    }

    :host ::ng-deep .fc .fc-day-other .fc-daygrid-day-top {
      opacity: 1;
    }

    :host ::ng-deep .fc .fc-day-other .fc-daygrid-day-number {
      color: #94a3b8;
      font-weight: 500;
    }

    :host-context(.dark) ::ng-deep .fc .fc-day-other .fc-daygrid-day-number {
      color: #64748b;
    }

    :host ::ng-deep .fc .fc-daygrid-day-frame {
      min-height: 100%;
    }

    :host ::ng-deep .fc .fc-daygrid-day-events {
      margin: 0 0.2rem 0.15rem;
      gap: 2px;
      position: relative;
      z-index: 1;
      overflow: visible;
    }

    /* expandRows → balanced body: absolute events need a floor or pills vanish */
    :host ::ng-deep .fc .fc-daygrid-body-balanced .fc-daygrid-day-events {
      min-height: 1.3rem;
    }

    :host ::ng-deep .fc .fc-daygrid-event-harness {
      margin-top: 2px;
    }

    :host ::ng-deep .fc .fc-daygrid-event-harness-abs {
      overflow: visible;
    }

    :host ::ng-deep .fc .fc-daygrid-block-event .fc-event-main {
      overflow: visible;
    }

    :host ::ng-deep .fc .fc-daygrid-block-event .fc-event-title {
      overflow: visible;
      text-overflow: clip;
      white-space: normal;
    }

    /* —— Event pills —— */
    :host ::ng-deep .fc .fc-daygrid-block-event.calendar-pill,
    :host ::ng-deep .fc .fc-daygrid-block-event.calendar-pill .fc-event-main {
      border-radius: 8px;
    }

    :host ::ng-deep .fc .fc-h-event.calendar-pill {
      border-radius: 5px;
      border-width: 1px;
      font-size: 0.625rem;
      line-height: 1.2;
      min-height: 1rem;
      padding: 1px 4px;
    }

    :host ::ng-deep .fc .fc-h-event.calendar-pill .fc-event-main-frame {
      overflow: visible;
    }

    :host ::ng-deep .fc .fc-h-event.calendar-pill .fc-event-title {
      font-weight: 600;
      padding: 0;
    }

    :host ::ng-deep .fc .fc-h-event.calendar-weekend-pill .fc-event-title {
      font-style: italic;
      font-weight: 600;
    }

    :host ::ng-deep .fc .fc-daygrid-more-link {
      font-size: 0.7rem;
      font-weight: 600;
      color: #6366f1;
    }

    :host ::ng-deep .fc .fc-highlight {
      background: rgb(99 102 241 / 0.18);
      border-radius: 8px;
    }

    :host-context(.dark) ::ng-deep .fc .fc-highlight {
      background: rgb(129 140 248 / 0.22);
    }
  `,
})
export class CalendarViewComponent {
  readonly entries = input<WorkEntry[]>([]);
  readonly holidays = input<Holiday[]>([]);
  readonly dateSelected = output<string>();
  readonly entrySelected = output<WorkEntry>();
  /** Drag across day cells in month view to open bulk apply. */
  readonly rangeSelected = output<string[]>();

  private readonly fc = viewChild<FullCalendarComponent>('calendar');

  readonly calendarOptions = computed<CalendarOptions>(() => {
    const entries = this.entries();
    const holidays = dedupeHolidaysByDate(this.holidays());
    const holidayDates = new Set(holidays.map((h) => h.date));
    const entryDates = new Set(entries.map((e) => e.date));

    return {
      plugins: [dayGridPlugin, interactionPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: {
        left: 'title',
        center: '',
        right: 'today prev,next',
      },
      height: '100%',
      expandRows: true,
      editable: false,
      selectable: true,
      selectMirror: true,
      /** Avoid accidental bulk open on tiny pointer jitter */
      selectMinDistance: 6,
      /** Don’t collapse all pills into a broken “+more” when cells are short */
      dayMaxEvents: false,
      dayCellClassNames: (arg) => {
        const ymd = formatLocalYmd(arg.date);
        const classes: string[] = [];
        const dow = arg.date.getDay();
        if (dow === 0 || dow === 6) {
          classes.push('fc-calendar-weekend-cell');
        }
        if (holidayDates.has(ymd)) {
          classes.push('fc-calendar-holiday-cell');
        }
        return classes;
      },
      events: (info, successCallback) => {
        const weekends = weekendBadgeEvents(info.start, info.end, holidayDates);
        const holidayEvents = holidays.map(toPublicHolidayEvent);
        const impliedOffice = defaultOfficeBadgeEvents(info.start, info.end, holidayDates, entryDates);
        const workEvents = entries.map(toWorkEntryEvent);
        successCallback([...weekends, ...holidayEvents, ...impliedOffice, ...workEvents]);
      },
      eventDidMount: (info) => {
        const kind = info.event.extendedProps['kind'] as string | undefined;
        if (kind === CALENDAR_EVENT_KIND.workEntry) {
          const type = info.event.extendedProps['entryType'] as WorkEntryType | undefined;
          const notes = info.event.extendedProps['notes'] as string | null | undefined;
          const leaveType = info.event.extendedProps['leaveType'] as string | null | undefined;
          const leaveCategory = info.event.extendedProps['leaveCategory'] as string | null | undefined;
          if (type) {
            info.el.setAttribute(
              'title',
              workEntryEventTooltip(type, leaveCategory ?? null, leaveType ?? null, notes ?? null),
            );
          }
          return;
        }
        if (kind === CALENDAR_EVENT_KIND.publicHoliday) {
          const name = info.event.extendedProps['holidayName'] as string;
          const t = info.event.extendedProps['holidayType'] as string;
          const flex = info.event.extendedProps['flexibility'] as string;
          info.el.setAttribute('title', `${publicHolidayEventTitle(name)} — ${t}, ${flex}`);
          return;
        }
        if (kind === CALENDAR_EVENT_KIND.weekend) {
          info.el.setAttribute('title', WEEKEND_EVENT_TITLE);
          return;
        }
        if (kind === CALENDAR_EVENT_KIND.defaultOffice) {
          info.el.setAttribute(
            'title',
            'Office (default weekday) — click to add or change (WFH, leave, holiday, …)',
          );
        }
      },
      select: (info) => {
        const dates = expandSelectToDateStrings(info.start, info.end);
        if (dates.length > 0) {
          this.rangeSelected.emit(dates);
        }
        setTimeout(() => this.fc()?.getApi().unselect(), 0);
      },
      dateClick: (info) => {
        this.dateSelected.emit(info.dateStr);
      },
      eventClick: (info) => {
        const kind = info.event.extendedProps['kind'] as string | undefined;
        if (kind === CALENDAR_EVENT_KIND.publicHoliday || kind === CALENDAR_EVENT_KIND.weekend) {
          info.jsEvent.preventDefault();
          info.jsEvent.stopPropagation();
          return;
        }
        if (kind === CALENDAR_EVENT_KIND.defaultOffice) {
          const iso = (info.event.startStr ?? '').split('T')[0];
          if (iso) {
            this.dateSelected.emit(iso);
          }
          info.jsEvent.preventDefault();
          return;
        }
        const id = Number(info.event.id);
        if (Number.isNaN(id)) {
          info.jsEvent.preventDefault();
          return;
        }
        const found = entries.find((x) => x.id === id);
        if (found) {
          this.entrySelected.emit(found);
        }
      },
    };
  });
}

function dedupeHolidaysByDate(rows: Holiday[]): Holiday[] {
  const map = new Map<string, Holiday>();
  for (const h of rows) {
    if (!map.has(h.date)) {
      map.set(h.date, h);
    }
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}
