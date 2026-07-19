package com.krishna.habit_tracker.service;

import com.krishna.habit_tracker.dto.HabbitRequestDto;
import com.krishna.habit_tracker.dto.HabitCreateRequestDto;
import com.krishna.habit_tracker.dto.HabitResponseDto;
import com.krishna.habit_tracker.dto.HabitUpdateRequestDto;

import java.time.LocalDate;
import java.util.List;

/**
 * Business logic for the Habit Management feature: creating, editing,
 * deleting, listing habits, and toggling/reading their daily completion.
 * The controller depends on this interface (not the concrete
 * implementation), which is the essence of Dependency Injection: the
 * controller doesn't need to know HOW habits are stored, only that
 * something implementing this contract can do it.
 */
public interface HabitService {

    /**
     * Loads every habit belonging to a user, along with which days of
     * the given month/year each one was completed on. This is the main
     * read path both the Dashboard and the Habits page use.
     *
     * @param username the user to load habits for
     * @param year the calendar year, e.g. 2026
     * @param month the calendar month, 1 (January) to 12 (December)
     * @return one entry per habit the user has ever created; habits with
     *         nothing checked off this month are still included, just
     *         with an empty {@code completedDays} list
     */
    List<HabitResponseDto> getHabitsForMonth(String username, int year, int month);

    /**
     * Creates a new habit for a user. Rejects a name that already
     * exists for that user (case-insensitive) with a 409, rather than
     * silently creating a confusing duplicate.
     *
     * @param username the user the habit belongs to (auto-created if new)
     * @param request the habit's fields, as filled in on the Add Habit form
     * @return the newly created habit, with an empty completedDays list
     */
    HabitResponseDto createHabit(String username, HabitCreateRequestDto request);

    /**
     * Updates an existing habit's fields. Only fields present (non-null)
     * in the request are changed - this supports the Edit form (a full
     * replace) as well as the quick active/inactive toggle (a
     * single-field partial update) with the same method.
     *
     * @param username the owning user, used to make sure a user can only edit their own habits
     * @param habitId the habit to update
     * @param request the fields to change
     * @return the updated habit
     */
    HabitResponseDto updateHabit(String username, Long habitId, HabitUpdateRequestDto request);

    /**
     * Deletes a habit and, via the entity's cascade configuration, all
     * of its daily entries.
     *
     * @param username the owning user
     * @param habitId the habit to delete
     */
    void deleteHabit(String username, Long habitId);

    /**
     * Flips one habit's completion for one specific date: creates the
     * entry if it doesn't exist yet, removes it if it does. This backs
     * the Dashboard's click-a-day-to-toggle interaction.
     *
     * @param username the owning user
     * @param habitId the habit being toggled
     * @param date the calendar date being toggled
     * @return the habit's full state for that date's month, reflecting the change
     */
    HabitResponseDto toggleEntry(String username, Long habitId, LocalDate date);

    /**
     * Replaces a user's entire set of checkmarks for one month with the
     * data provided, creating any new habits by name as needed. This is
     * the legacy "Save whole grid" endpoint, kept for the original
     * HabitTracker page - the newer Habits/Dashboard pages use
     * createHabit/updateHabit/toggleEntry instead.
     *
     * @param username the user the habits belong to (auto-created if new)
     * @param year the calendar year, e.g. 2026
     * @param month the calendar month, 1 (January) to 12 (December)
     * @param habits the full list of habit rows currently in the grid
     * @return the saved state, in the same shape {@link #getHabitsForMonth} returns
     */
    List<HabitResponseDto> saveHabitsForMonth(String username, int year, int month, List<HabbitRequestDto> habits);
}
