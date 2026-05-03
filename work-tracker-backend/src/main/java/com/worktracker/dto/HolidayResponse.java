package com.worktracker.dto;

import com.worktracker.model.HolidayFlexibility;
import com.worktracker.model.HolidayType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HolidayResponse {

    private Long id;
    private LocalDate date;
    private String name;
    private HolidayType type;
    private HolidayFlexibility flexibility;
}
