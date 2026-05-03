package com.worktracker.dto;

import com.worktracker.model.WorkEntryType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkEntryResponse {

    private Long id;
    private LocalDate date;
    private WorkEntryType type;
    private String leaveType;
    private String leaveCategory;
    private String notes;
}
