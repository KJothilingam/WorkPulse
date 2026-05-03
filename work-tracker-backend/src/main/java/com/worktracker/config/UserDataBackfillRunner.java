package com.worktracker.config;

import com.worktracker.entity.AppUser;
import com.worktracker.repository.TaskRepository;
import com.worktracker.repository.UserRepository;
import com.worktracker.repository.WorkEntryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Assigns legacy rows (created before multi-user) to the first user in {@code app_user}.
 */
@Component
@Order(5)
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UserDataBackfillRunner implements ApplicationRunner {

    private final UserRepository userRepository;
    private final WorkEntryRepository workEntryRepository;
    private final TaskRepository taskRepository;

    @Override
    public void run(ApplicationArguments args) {
        AppUser first = userRepository.findAll().stream().findFirst().orElse(null);
        if (first == null) {
            return;
        }
        int w = workEntryRepository.assignUserWhereNull(first);
        int t = taskRepository.assignUserWhereNull(first);
        if (w > 0 || t > 0) {
            log.info("Assigned orphaned work_entry rows: {}, task rows: {} to user id {}", w, t, first.getId());
        }
    }
}
