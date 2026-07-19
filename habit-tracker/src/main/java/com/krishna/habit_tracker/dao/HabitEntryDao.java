package com.krishna.habit_tracker.dao;

import com.krishna.habit_tracker.Entity.Habit;
import com.krishna.habit_tracker.Entity.HabitEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

/**
 * Repository for {@link HabitEntry} rows - the individual "this habit
 * was completed on this date" records that make up a month's checkmarks.
 */
public interface HabitEntryDao extends JpaRepository<HabitEntry, Long> {

    /**
     * Returns all entries for one habit that fall within a date range
     * (inclusive on both ends). Used to load a single month's checkmarks
     * for a habit: callers pass the first and last day of that month.
     *
     * @param habit the habit to fetch entries for
     * @param start the first date to include
     * @param end the last date to include
     * @return the matching entries, in no particular order
     */
    List<HabitEntry> findByHabitAndDateBetween(Habit habit, LocalDate start, LocalDate end);

    /**
     * Deletes all entries for one habit within a date range (inclusive).
     * <p>
     * We use this to clear out a month's old checkmarks right before
     * writing the new ones, so that saving is idempotent - saving the
     * same grid twice in a row produces the same end state rather than
     * duplicate rows.
     *
     * @param habit the habit whose entries should be cleared
     * @param start the first date to include
     * @param end the last date to include
     */
    void deleteByHabitAndDateBetween(Habit habit, LocalDate start, LocalDate end);
}
