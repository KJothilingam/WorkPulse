package com.worktracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveCategoryOptionDto {

    private String code;
    private String label;
    private String shortLabel;
    private int quota;
}
