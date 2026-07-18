package com.krishna.habit_tracker.controller;

import com.krishna.habit_tracker.dto.HabitResponseDto;
import com.krishna.habit_tracker.dto.HabitSaveRequestDto;
import com.krishna.habit_tracker.service.HabitService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST API for reading and saving a user's habi t grid for a given month.
 * <p>
 * All endpoints live under {@code /api/habits/{username}/{year}/{month}}
 * because a month's worth of habit data is naturally identified by all
 * three of those things together - there's no single simpler resource
 * id to use instead.
 * <p>
 * {@code @Validated} at the class level is what makes the
 * {@code @Min}/{@code @Max} annotations on the {@code @PathVariable}
 * parameters below actually get enforced by Spring (without it, they
 * would silently be ignored).
 */
@RestController
@RequestMapping("/api/habits")
@Validated
@RequiredArgsConstructor
public class HabbitController {

    private final HabitService habitService;

    /**
     * Fetches every habit the user owns, along with which days of the
     * given month each one was completed on.
     *
     * @param username the user to load habits for
     * @param year the calendar year, e.g. 2026
     * @param month the calendar month, 1-12
     * @return 200 OK with the habit list (an empty list if the user has none yet)
     */
    @GetMapping("/{username}/{year}/{month}")
    public ResponseEntity<List<HabitResponseDto>> getHabitsForMonth(
            @PathVariable @NotBlank String username,
            @PathVariable int year,
            @PathVariable @Min(1) @Max(12) int month) {

        return ResponseEntity.ok(habitService.getHabitsForMonth(username, year, month));
    }

    /**
     * Replaces a user's entire set of checkmarks for one month with the
     * data provided. This is a {@code PUT}, not a {@code POST}, because
     * the operation is idempotent - saving the same grid state twice in
     * a row leaves the data in the same end state, which is exactly what
     * PUT means in REST (a full replace of a resource), whereas POST
     * usually implies "create something new" or a non-idempotent action.
     *
     * @param username the user the habits belong to (auto-created if new)
     * @param year the calendar year, e.g. 2026
     * @param month the calendar month, 1-12
     * @param request the full current state of the habit grid
     * @return 200 OK with the saved state, echoed back for the frontend to display
     */
    @PutMapping("/{username}/{year}/{month}")
    public ResponseEntity<List<HabitResponseDto>> saveHabitsForMonth(
            @PathVariable @NotBlank String username,
            @PathVariable int year,
            @PathVariable @Min(1) @Max(12) int month,
            @Valid @RequestBody HabitSaveRequestDto request) {

        List<HabitResponseDto> saved = habitService.saveHabitsForMonth(username, year, month, request.getHabits());
        return ResponseEntity.ok(saved);
    }
}
