package com.worktracker.config;

import com.worktracker.entity.AppUser;
import com.worktracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds the first application user from {@link AppAuthProperties} when the {@code app_user} table is empty.
 */
@Component
@Order(1)
@RequiredArgsConstructor
@Slf4j
public class UserBootstrapRunner implements ApplicationRunner {

    private final UserRepository userRepository;
    private final AppAuthProperties appAuthProperties;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.count() > 0) {
            return;
        }
        String hash = appAuthProperties.getPasswordHash();
        if (hash == null || hash.isBlank()) {
            log.warn("No users in database and app.auth.password-hash is empty — sign-in will fail until a user is created.");
            return;
        }
        AppUser user = AppUser.builder()
                .username(appAuthProperties.getUsername().trim())
                .passwordHash(hash.trim())
                .build();
        userRepository.save(user);
        log.info("Created initial user '{}'", user.getUsername());
    }
}
