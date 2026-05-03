package com.worktracker.service;

import com.worktracker.dto.TaskRequest;
import com.worktracker.dto.TaskResponse;
import com.worktracker.entity.AppUser;
import com.worktracker.entity.Task;
import com.worktracker.mapper.TaskMapper;
import com.worktracker.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository repository;
    private final TaskMapper mapper;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public List<TaskResponse> findAll() {
        long uid = currentUserService.requireCurrentUserId();
        return repository.findByUser_IdOrderByIdAsc(uid).stream().map(mapper::toResponse).toList();
    }

    @Transactional
    public TaskResponse create(TaskRequest request) {
        AppUser owner = currentUserService.requireCurrentUser();
        Task saved = repository.save(mapper.toNewEntity(request, owner));
        return mapper.toResponse(saved);
    }

    @Transactional
    public TaskResponse update(Long id, TaskRequest request) {
        long uid = currentUserService.requireCurrentUserId();
        Task existing = repository.findByIdAndUser_Id(id, uid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        mapper.apply(request, existing);
        return mapper.toResponse(repository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        long uid = currentUserService.requireCurrentUserId();
        Task existing = repository.findByIdAndUser_Id(id, uid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        repository.delete(existing);
    }
}
