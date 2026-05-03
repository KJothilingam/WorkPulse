package com.worktracker.repository;

import com.worktracker.entity.AppUser;
import com.worktracker.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByUser_IdOrderByIdAsc(Long userId);

    Optional<Task> findByIdAndUser_Id(Long id, Long userId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Task t SET t.user = :user WHERE t.user IS NULL")
    int assignUserWhereNull(@Param("user") AppUser user);
}
