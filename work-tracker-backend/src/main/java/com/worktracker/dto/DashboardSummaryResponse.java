package com.worktracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardSummaryResponse {

    private long totalLeaves;
    private long remainingLeaves;
    /** Sum of configured category quotas (or annual total fallback). */
    private long leaveQuotaTotal;
    private long wfhDays;
    private long officeDays;
    /** Saturday/Sunday calendar days from 1 Jan through today (inclusive). */
    private long weekendDaysYearToDate;
    /** Saturday/Sunday calendar days from tomorrow through 31 Dec (rest of year). */
    private long weekendDaysRemainingInYear;
    private List<MonthlyLeaveDto> monthlyBreakdown;
    private DistributionDto distribution;
    private List<LeaveBucketDto> leaveBreakdown;
    private List<DailyHoursDto> workingHoursLast7Days;
}
