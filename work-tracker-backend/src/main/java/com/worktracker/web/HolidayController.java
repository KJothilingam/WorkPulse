package com.worktracker.web;

import com.worktracker.dto.HolidayResponse;
import com.worktracker.service.HolidayService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Year;
import java.util.List;

@RestController
@RequestMapping("/api/holidays")
@RequiredArgsConstructor
public class HolidayController {

    private final HolidayService holidayService;

    @GetMapping
    public List<HolidayResponse> list(@RequestParam(name = "year", required = false) Integer year) {
        int y = year != null ? year : Year.now().getValue();
        return holidayService.findByYear(y);
    }
}
