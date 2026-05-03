package com.worktracker.repository;

import com.worktracker.entity.AppUser;
import com.worktracker.entity.WorkEntry;
import com.worktracker.model.WorkEntryType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WorkEntryRepository extends JpaRepository<WorkEntry, Long> {

    List<WorkEntry> findByUser_IdOrderByDateAsc(Long userId);

    List<WorkEntry> findByUser_IdAndDateBetweenOrderByDateAsc(Long userId, LocalDate start, LocalDate end);

    Optional<WorkEntry> findByUser_IdAndDate(Long userId, LocalDate date);

    Optional<WorkEntry> findByIdAndUser_Id(Long id, Long userId);

    boolean existsByUser_IdAndDate(Long userId, LocalDate date);

    boolean existsByUser_IdAndDateAndIdNot(Long userId, LocalDate date, Long id);

    long countByUser_IdAndTypeAndDateBetween(Long userId, WorkEntryType type, LocalDate start, LocalDate end);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE WorkEntry w SET w.user = :user WHERE w.user IS NULL")
    int assignUserWhereNull(@Param("user") AppUser user);
}
