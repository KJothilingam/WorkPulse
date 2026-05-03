package com.worktracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MeResponse {

    private boolean authenticated;
    private String username;
    /** Present when {@code authenticated} is true. */
    private Long userId;
}
