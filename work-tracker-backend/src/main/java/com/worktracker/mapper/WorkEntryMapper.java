package com.worktracker.mapper;

import com.worktracker.dto.WorkEntryRequest;
import com.worktracker.dto.WorkEntryResponse;
import com.worktracker.entity.AppUser;
import com.worktracker.entity.WorkEntry;
import org.springframework.stereotype.Component;

@Component
public class WorkEntryMapper {

    public WorkEntryResponse toResponse(WorkEntry entity) {
        if (entity == null) {
            return null;
        }
        return WorkEntryResponse.builder()
                .id(entity.getId())
                .date(entity.getDate())
                .type(entity.getType())
                .leaveType(entity.getLeaveType())
                .leaveCategory(entity.getLeaveCategory())
                .notes(entity.getNotes())
                .build();
    }

    public void apply(WorkEntryRequest request, WorkEntry target) {
        target.setDate(request.getDate());
        target.setType(request.getType());
        target.setLeaveType(request.getLeaveType());
        target.setLeaveCategory(request.getLeaveCategory());
        target.setNotes(request.getNotes());
    }

    public WorkEntry toNewEntity(WorkEntryRequest request, AppUser owner) {
        WorkEntry e = new WorkEntry();
        apply(request, e);
        e.setUser(owner);
        return e;
    }
}
