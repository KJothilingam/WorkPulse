package com.worktracker.config;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;

@Component
@ConfigurationProperties(prefix = "app.leave")
@Getter
@Setter
public class LeaveProperties {

    /**
     * Fallback total when no categories configured (legacy).
     */
    private int annualTotal = 22;

    /**
     * Hours credited per day for OFFICE or WFH when building working-hours chart.
     */
    private double workDayHours = 8.0;

    /**
     * Ordered map: code → definition (EL, ML, SL, …). YAML order preserved.
     */
    private Map<String, CategoryDefinition> categories = new LinkedHashMap<>();

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CategoryDefinition {
        private String label = "";
        private String shortLabel = "";
        private int quota = 0;
    }

    public int resolveTotalQuota() {
        if (categories == null || categories.isEmpty()) {
            return Math.max(0, annualTotal);
        }
        return categories.values().stream().mapToInt(CategoryDefinition::getQuota).sum();
    }
}
