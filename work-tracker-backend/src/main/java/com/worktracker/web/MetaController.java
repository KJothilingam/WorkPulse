package com.worktracker.web;

import com.worktracker.config.LeaveProperties;
import com.worktracker.dto.LeaveCategoryOptionDto;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/meta")
@RequiredArgsConstructor
public class MetaController {

    private final LeaveProperties leaveProperties;

    @GetMapping("/leave-categories")
    public List<LeaveCategoryOptionDto> leaveCategories() {
        Map<String, LeaveProperties.CategoryDefinition> cats = leaveProperties.getCategories();
        if (cats == null || cats.isEmpty()) {
            return List.of();
        }
        List<LeaveCategoryOptionDto> out = new ArrayList<>();
        for (Map.Entry<String, LeaveProperties.CategoryDefinition> e : cats.entrySet()) {
            LeaveProperties.CategoryDefinition def = e.getValue();
            out.add(LeaveCategoryOptionDto.builder()
                    .code(e.getKey())
                    .label(def.getLabel())
                    .shortLabel(def.getShortLabel())
                    .quota(def.getQuota())
                    .build());
        }
        return out;
    }
}
