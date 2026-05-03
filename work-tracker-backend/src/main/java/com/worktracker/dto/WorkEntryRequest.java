package com.worktracker.dto;

import com.worktracker.model.WorkEntryType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkEntryRequest {

    @NotNull
    private LocalDate date;

    @NotNull
    private WorkEntryType type;

    private String leaveType;

    /** Required for LEAVE when leave categories are configured (e.g. EL, ML). */
    private String leaveCategory;

    private String notes;
}
