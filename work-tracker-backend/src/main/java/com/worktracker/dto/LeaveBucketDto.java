package com.worktracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveBucketDto {

    private String code;
    private String label;
    private String shortLabel;
    private long quota;
    private long consumed;
    private long available;
}
