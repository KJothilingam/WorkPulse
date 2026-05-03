package com.worktracker.service;

import com.worktracker.config.LeaveProperties;
import com.worktracker.dto.WorkEntryRequest;
import com.worktracker.dto.WorkEntryResponse;
import com.worktracker.entity.AppUser;
import com.worktracker.entity.WorkEntry;
import com.worktracker.mapper.WorkEntryMapper;
import com.worktracker.model.WorkEntryType;
import com.worktracker.repository.WorkEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class WorkEntryService {

    private final WorkEntryRepository repository;
    private final WorkEntryMapper mapper;
    private final LeaveProperties leaveProperties;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public List<WorkEntryResponse> findAll() {
        long uid = currentUserService.requireCurrentUserId();
        return repository.findByUser_IdOrderByDateAsc(uid).stream().map(mapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public WorkEntryResponse findById(Long id) {
        long uid = currentUserService.requireCurrentUserId();
        return repository.findByIdAndUser_Id(id, uid).map(mapper::toResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Entry not found"));
    }

    @Transactional
    public WorkEntryResponse create(WorkEntryRequest request) {
        AppUser owner = currentUserService.requireCurrentUser();
        normalizeLeaveFields(request);
        long uid = owner.getId();
        if (repository.existsByUser_IdAndDate(uid, request.getDate())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An entry already exists for this date");
        }
        WorkEntry saved = repository.save(mapper.toNewEntity(request, owner));
        return mapper.toResponse(saved);
    }

    @Transactional
    public WorkEntryResponse update(Long id, WorkEntryRequest request) {
        AppUser owner = currentUserService.requireCurrentUser();
        long uid = owner.getId();
        normalizeLeaveFields(request);
        WorkEntry existing = repository.findByIdAndUser_Id(id, uid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Entry not found"));
        if (repository.existsByUser_IdAndDateAndIdNot(uid, request.getDate(), id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Another entry already exists for this date");
        }
        mapper.apply(request, existing);
        return mapper.toResponse(repository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        long uid = currentUserService.requireCurrentUserId();
        WorkEntry existing = repository.findByIdAndUser_Id(id, uid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Entry not found"));
        repository.delete(existing);
    }

    private void normalizeLeaveFields(WorkEntryRequest request) {
        if (request.getType() != WorkEntryType.LEAVE) {
            request.setLeaveCategory(null);
            return;
        }
        Map<String, LeaveProperties.CategoryDefinition> cats = leaveProperties.getCategories();
        if (cats == null || cats.isEmpty()) {
            if (request.getLeaveCategory() != null && request.getLeaveCategory().isBlank()) {
                request.setLeaveCategory(null);
            }
            return;
        }
        String raw = request.getLeaveCategory();
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Leave category is required");
        }
        String trimmed = raw.trim();
        if (cats.containsKey(trimmed)) {
            request.setLeaveCategory(trimmed);
            return;
        }
        String upper = trimmed.toUpperCase();
        if (cats.containsKey(upper)) {
            request.setLeaveCategory(upper);
            return;
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown leave category: " + trimmed);
    }
}
