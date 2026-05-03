package com.worktracker.config;

import com.worktracker.entity.Holiday;
import com.worktracker.model.HolidayFlexibility;
import com.worktracker.model.HolidayType;
import com.worktracker.repository.HolidayRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

/**
 * Seeds reference holidays when the table is empty (local/dev convenience).
 */
@Component
@Order(10)
@RequiredArgsConstructor
public class HolidaySeedRunner implements ApplicationRunner {

    private final HolidayRepository holidayRepository;

    @Override
    public void run(ApplicationArguments args) {
        if (holidayRepository.count() > 0) {
            return;
        }
        int y = 2026;
        holidayRepository.saveAll(List.of(
                Holiday.builder().holidayDate(LocalDate.of(y, 1, 1)).name("New Year").type(HolidayType.NATIONAL).flexibility(HolidayFlexibility.MANDATORY).build(),
                Holiday.builder().holidayDate(LocalDate.of(y, 1, 15)).name("Pongal").type(HolidayType.FESTIVAL).flexibility(HolidayFlexibility.MANDATORY).build(),
                Holiday.builder().holidayDate(LocalDate.of(y, 1, 26)).name("Republic Day").type(HolidayType.NATIONAL).flexibility(HolidayFlexibility.MANDATORY).build(),
                Holiday.builder().holidayDate(LocalDate.of(y, 4, 14)).name("Tamil New Year").type(HolidayType.FESTIVAL).flexibility(HolidayFlexibility.MANDATORY).build(),
                Holiday.builder().holidayDate(LocalDate.of(y, 5, 1)).name("Labour Day").type(HolidayType.NATIONAL).flexibility(HolidayFlexibility.MANDATORY).build(),
                Holiday.builder().holidayDate(LocalDate.of(y, 5, 28)).name("Bakri Eid").type(HolidayType.FESTIVAL).flexibility(HolidayFlexibility.MANDATORY).build(),
                Holiday.builder().holidayDate(LocalDate.of(y, 9, 14)).name("Ganpati/Vinayagar Poojai").type(HolidayType.FESTIVAL).flexibility(HolidayFlexibility.MANDATORY).build(),
                Holiday.builder().holidayDate(LocalDate.of(y, 10, 2)).name("Gandhi Jayanti").type(HolidayType.NATIONAL).flexibility(HolidayFlexibility.MANDATORY).build(),
                Holiday.builder().holidayDate(LocalDate.of(y, 10, 20)).name("Vijayadashmi/Dushera").type(HolidayType.FESTIVAL).flexibility(HolidayFlexibility.MANDATORY).build(),
                Holiday.builder().holidayDate(LocalDate.of(y, 12, 25)).name("Christmas").type(HolidayType.FESTIVAL).flexibility(HolidayFlexibility.MANDATORY).build()
        ));
    }
}
