package com.worktracker.mapper;

import com.worktracker.dto.TaskRequest;
import com.worktracker.dto.TaskResponse;
import com.worktracker.entity.AppUser;
import com.worktracker.entity.Task;
import org.springframework.stereotype.Component;

@Component
public class TaskMapper {

    public TaskResponse toResponse(Task entity) {
        if (entity == null) {
            return null;
        }
        return TaskResponse.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .description(entity.getDescription())
                .status(entity.getStatus())
                .build();
    }

    public void apply(TaskRequest request, Task target) {
        target.setTitle(request.getTitle());
        target.setDescription(request.getDescription());
        target.setStatus(request.getStatus());
    }

    public Task toNewEntity(TaskRequest request, AppUser owner) {
        Task t = new Task();
        apply(request, t);
        t.setUser(owner);
        return t;
    }
}
