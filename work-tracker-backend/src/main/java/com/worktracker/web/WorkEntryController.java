package com.worktracker.web;

import com.worktracker.dto.WorkEntryRequest;
import com.worktracker.dto.WorkEntryResponse;
import com.worktracker.service.WorkEntryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/entries")
@RequiredArgsConstructor
public class WorkEntryController {

    private final WorkEntryService workEntryService;

    @GetMapping
    public List<WorkEntryResponse> list() {
        return workEntryService.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkEntryResponse create(@Valid @RequestBody WorkEntryRequest request) {
        return workEntryService.create(request);
    }

    @PutMapping("/{id}")
    public WorkEntryResponse update(@PathVariable Long id, @Valid @RequestBody WorkEntryRequest request) {
        return workEntryService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        workEntryService.delete(id);
    }
}
