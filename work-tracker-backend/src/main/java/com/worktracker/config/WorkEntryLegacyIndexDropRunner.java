package com.worktracker.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;

/**
 * Drops the legacy global-unique index on {@code work_entry.date} so the same calendar day can exist
 * for different users (replaced by unique {@code (user_id, date)}).
 */
@Component
@Order(2)
@RequiredArgsConstructor
@Slf4j
public class WorkEntryLegacyIndexDropRunner implements ApplicationRunner {

    private final DataSource dataSource;

    @Override
    public void run(ApplicationArguments args) {
        try (Connection c = dataSource.getConnection(); Statement s = c.createStatement()) {
            s.execute("ALTER TABLE work_entry DROP INDEX uk_work_entry_date");
            log.info("Dropped legacy index uk_work_entry_date on work_entry");
        } catch (Exception e) {
            log.debug("Skipping drop of uk_work_entry_date: {}", e.getMessage());
        }
    }
}
