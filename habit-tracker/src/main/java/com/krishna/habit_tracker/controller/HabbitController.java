package com.krishna.habit_tracker.controller;

import com.krishna.habit_tracker.dto.HabitCreateRequestDto;
import com.krishna.habit_tracker.dto.HabitResponseDto;
import com.krishna.habit_tracker.dto.HabitSaveRequestDto;
import com.krishna.habit_tracker.dto.HabitUpdateRequestDto;
import com.krishna.habit_tracker.service.HabitService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

/**
 * REST API for the Habit Management feature: creating, editing,
 * deleting, and listing a user's habits, plus reading/toggling their
 * daily completion.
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
     * given month each one was completed on. Used by both the Dashboard
     * (to render the grid) and the Habits page (to show "this month"
     * mini-stats on each card).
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
     * Creates a new habit from the Add Habit form.
     *
     * @param username the user the habit belongs to (auto-created if new)
     * @param request the habit's fields
     * @return 201 Created with the new habit
     */
    @PostMapping("/{username}")
    public ResponseEntity<HabitResponseDto> createHabit(
            @PathVariable @NotBlank String username,
            @Valid @RequestBody HabitCreateRequestDto request) {

        HabitResponseDto created = habitService.createHabit(username, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * Updates an existing habit's fields (a full edit, or a quick
     * active/inactive toggle - both use this same endpoint, since only
     * the fields actually present in the body are changed).
     *
     * @param username the owning user
     * @param habitId the habit to update
     * @param request the fields to change
     * @return 200 OK with the updated habit
     */
    @PutMapping("/{username}/{habitId}")
    public ResponseEntity<HabitResponseDto> updateHabit(
            @PathVariable @NotBlank String username,
            @PathVariable Long habitId,
            @Valid @RequestBody HabitUpdateRequestDto request) {

        HabitResponseDto updated = habitService.updateHabit(username, habitId, request);
        return ResponseEntity.ok(updated);
    }

    /**
     * Deletes a habit (and, via cascade, all of its daily entries).
     *
     * @param username the owning user
     * @param habitId the habit to delete
     * @return 204 No Content
     */
    @DeleteMapping("/{username}/{habitId}")
    public ResponseEntity<Void> deleteHabit(
            @PathVariable @NotBlank String username,
            @PathVariable Long habitId) {

        habitService.deleteHabit(username, habitId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Toggles one habit's completion for one specific date - this is
     * what fires when a user clicks a day cell on the Dashboard grid.
     *
     * @param username the owning user
     * @param habitId the habit being toggled
     * @param date the calendar date being toggled, as an ISO string (YYYY-MM-DD)
     * @return 200 OK with the habit's updated state for that date's month
     */
    @PutMapping("/{username}/{habitId}/entries/{date}")
    public ResponseEntity<HabitResponseDto> toggleEntry(
            @PathVariable @NotBlank String username,
            @PathVariable Long habitId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        HabitResponseDto updated = habitService.toggleEntry(username, habitId, date);
        return ResponseEntity.ok(updated);
    }

    /**
     * Replaces a user's entire set of checkmarks for one month with the
     * data provided. This is a {@code PUT}, not a {@code POST}, because
     * the operation is idempotent - saving the same grid state twice in
     * a row leaves the data in the same end state, which is exactly what
     * PUT means in REST (a full replace of a resource), whereas POST
     * usually implies "create something new" or a non-idempotent action.
     * <p>
     * Kept for the original HabitTracker page; the Dashboard/Habits
     * pages use createHabit/updateHabit/toggleEntry above instead.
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
