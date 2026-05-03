package com.worktracker.service;

import com.worktracker.config.LeaveProperties;
import com.worktracker.dto.DailyHoursDto;
import com.worktracker.dto.DashboardSummaryResponse;
import com.worktracker.dto.DistributionDto;
import com.worktracker.dto.LeaveBucketDto;
import com.worktracker.dto.MonthlyLeaveDto;
import com.worktracker.entity.Holiday;
import com.worktracker.entity.WorkEntry;
import com.worktracker.model.WorkEntryType;
import com.worktracker.repository.HolidayRepository;
import com.worktracker.repository.WorkEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final WorkEntryRepository workEntryRepository;
    private final HolidayRepository holidayRepository;
    private final LeaveProperties leaveProperties;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse summary() {
        long userId = currentUserService.requireCurrentUserId();
        int year = LocalDate.now().getYear();
        LocalDate start = LocalDate.of(year, 1, 1);
        LocalDate end = LocalDate.of(year, 12, 31);

        List<WorkEntry> entries = workEntryRepository.findByUser_IdAndDateBetweenOrderByDateAsc(userId, start, end);

        LocalDate today = LocalDate.now();
        LocalDate officePeriodEnd = today.isAfter(end) ? end : today;
        List<Holiday> holidaysYtd = holidayRepository.findByHolidayDateBetweenOrderByHolidayDateAsc(start, officePeriodEnd);
        Set<LocalDate> publicHolidayDates = holidaysYtd.stream()
                .map(Holiday::getHolidayDate)
                .collect(Collectors.toSet());

        long office = countOfficeDaysYearToDate(entries, publicHolidayDates, year, officePeriodEnd);
        long wfh = entries.stream().filter(e -> e.getType() == WorkEntryType.WFH).count();
        long leave = entries.stream().filter(e -> e.getType() == WorkEntryType.LEAVE).count();

        Map<Integer, Long> leaveByMonth = entries.stream()
                .filter(e -> e.getType() == WorkEntryType.LEAVE)
                .collect(Collectors.groupingBy(e -> e.getDate().getMonthValue(), Collectors.counting()));

        List<MonthlyLeaveDto> monthly = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            monthly.add(MonthlyLeaveDto.builder()
                    .month(m)
                    .leaveCount(leaveByMonth.getOrDefault(m, 0L))
                    .build());
        }

        int quotaTotal = leaveProperties.resolveTotalQuota();
        long remaining = Math.max(0L, (long) quotaTotal - leave);

        List<LeaveBucketDto> leaveBreakdown = buildLeaveBreakdown(entries, leave);
        List<DailyHoursDto> workingHoursLast7Days = buildWorkingHoursLast7Days(userId);

        LocalDate weekendYtdEnd = today.isAfter(end) ? end : today;
        long weekendDaysYearToDate = countWeekendDays(start, weekendYtdEnd);
        LocalDate dayAfterToday = today.plusDays(1);
        long weekendDaysRemainingInYear = 0;
        if (!dayAfterToday.isAfter(end)) {
            weekendDaysRemainingInYear = countWeekendDays(dayAfterToday, end);
        }

        return DashboardSummaryResponse.builder()
                .totalLeaves(leave)
                .remainingLeaves(remaining)
                .leaveQuotaTotal(quotaTotal)
                .wfhDays(wfh)
                .officeDays(office)
                .weekendDaysYearToDate(weekendDaysYearToDate)
                .weekendDaysRemainingInYear(weekendDaysRemainingInYear)
                .monthlyBreakdown(monthly)
                .distribution(DistributionDto.builder()
                        .office(office)
                        .wfh(wfh)
                        .leave(leave)
                        .build())
                .leaveBreakdown(leaveBreakdown)
                .workingHoursLast7Days(workingHoursLast7Days)
                .build();
    }

    /**
     * Weekdays from 1 Jan through {@code periodEnd} (inclusive, capped at "today" in the API caller),
     * excluding weekends and company public holidays. Counts a day as office if there is no entry
     * (implicit office, same as calendar default) or the entry type is OFFICE; WFH, LEAVE, and HOLIDAY
     * exclude the day from this tally.
     */
    private long countOfficeDaysYearToDate(
            List<WorkEntry> yearEntries,
            Set<LocalDate> publicHolidayDates,
            int year,
            LocalDate periodEnd) {
        LocalDate yearStart = LocalDate.of(year, 1, 1);
        if (periodEnd.isBefore(yearStart)) {
            return 0;
        }
        Map<LocalDate, WorkEntry> byDate = yearEntries.stream()
                .collect(Collectors.toMap(WorkEntry::getDate, e -> e, (a, b) -> a));

        long count = 0;
        for (LocalDate d = yearStart; !d.isAfter(periodEnd); d = d.plusDays(1)) {
            DayOfWeek dow = d.getDayOfWeek();
            if (dow == DayOfWeek.SATURDAY || dow == DayOfWeek.SUNDAY) {
                continue;
            }
            if (publicHolidayDates.contains(d)) {
                continue;
            }
            WorkEntry we = byDate.get(d);
            if (we == null) {
                count++;
                continue;
            }
            WorkEntryType t = we.getType();
            if (t == WorkEntryType.OFFICE) {
                count++;
            }
        }
        return count;
    }

    /** Counts calendar Saturday/Sunday days inclusive between {@code from} and {@code toInclusive}. */
    private long countWeekendDays(LocalDate from, LocalDate toInclusive) {
        if (toInclusive.isBefore(from)) {
            return 0;
        }
        long n = 0;
        for (LocalDate d = from; !d.isAfter(toInclusive); d = d.plusDays(1)) {
            DayOfWeek dow = d.getDayOfWeek();
            if (dow == DayOfWeek.SATURDAY || dow == DayOfWeek.SUNDAY) {
                n++;
            }
        }
        return n;
    }

    private List<LeaveBucketDto> buildLeaveBreakdown(List<WorkEntry> ytdEntries, long totalLeaveDays) {
        Map<String, LeaveProperties.CategoryDefinition> cats = leaveProperties.getCategories();
        if (cats == null || cats.isEmpty()) {
            int q = leaveProperties.resolveTotalQuota();
            return List.of(LeaveBucketDto.builder()
                    .code("ALL")
                    .label("Leave days")
                    .shortLabel("LV")
                    .quota(q)
                    .consumed(totalLeaveDays)
                    .available(Math.max(0, q - totalLeaveDays))
                    .build());
        }

        List<LeaveBucketDto> rows = new ArrayList<>();
        for (Map.Entry<String, LeaveProperties.CategoryDefinition> e : cats.entrySet()) {
            String code = e.getKey();
            LeaveProperties.CategoryDefinition def = e.getValue();
            long consumed = ytdEntries.stream()
                    .filter(entry -> entry.getType() == WorkEntryType.LEAVE)
                    .filter(entry -> code.equals(entry.getLeaveCategory()))
                    .count();
            int quota = Math.max(0, def.getQuota());
            rows.add(LeaveBucketDto.builder()
                    .code(code)
                    .label(def.getLabel())
                    .shortLabel(def.getShortLabel())
                    .quota(quota)
                    .consumed(consumed)
                    .available(Math.max(0, quota - consumed))
                    .build());
        }
        return rows;
    }

    private List<DailyHoursDto> buildWorkingHoursLast7Days(long userId) {
        LocalDate today = LocalDate.now();
        LocalDate from = today.minusDays(6);
        List<WorkEntry> week = workEntryRepository.findByUser_IdAndDateBetweenOrderByDateAsc(userId, from, today);
        Map<LocalDate, WorkEntry> byDate = new LinkedHashMap<>();
        for (WorkEntry we : week) {
            byDate.putIfAbsent(we.getDate(), we);
        }
        double dayHours = leaveProperties.getWorkDayHours();
        List<DailyHoursDto> out = new ArrayList<>();
        for (LocalDate d = from; !d.isAfter(today); d = d.plusDays(1)) {
            double hours = 0;
            WorkEntry we = byDate.get(d);
            if (we != null && (we.getType() == WorkEntryType.OFFICE || we.getType() == WorkEntryType.WFH)) {
                hours = dayHours;
            }
            out.add(DailyHoursDto.builder()
                    .date(d.toString())
                    .hours(hours)
                    .build());
        }
        return out;
    }
}
