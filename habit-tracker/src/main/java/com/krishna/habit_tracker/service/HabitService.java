package com.krishna.habit_tracker.service;

import com.krishna.habit_tracker.dto.HabbitRequestDto;
import com.krishna.habit_tracker.dto.HabitResponseDto;

import java.util.List;

/**
 * Business logic for reading and saving a user's habits for a given
 * month. The controller depends on this interface (not the concrete
 * implementation), which is the essence of Dependency Injection: the
 * controller doesn't need to know HOW habits are stored, only that
 * something implementing this contract can do it. This makes it easy to
 * swap the implementation later (e.g. for testing with a fake) without
 * touching the controller at all.
 */
public interface HabitService {

    /**
     * Loads every habit belonging to a user, along with which days of
     * the given month/year each one was completed on.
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
     * Replaces a user's entire set of checkmarks for one month with the
     * data provided, creating any new habits by name as needed. This
     * mirrors the frontend's "Save" button, which always sends the
     * complete current state of the grid.
     *
     * @param username the user the habits belong to (auto-created if new)
     * @param year the calendar year, e.g. 2026
     * @param month the calendar month, 1 (January) to 12 (December)
     * @param habits the full list of habit rows currently in the grid
     * @return the saved state, in the same shape {@link #getHabitsForMonth} returns
     */
    List<HabitResponseDto> saveHabitsForMonth(String username, int year, int month, List<HabbitRequestDto> habits);
}
