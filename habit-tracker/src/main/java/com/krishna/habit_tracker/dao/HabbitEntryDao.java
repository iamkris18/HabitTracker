package com.krishna.habit_tracker.dao;

import com.krishna.habit_tracker.Entity.Habbit;
import com.krishna.habit_tracker.Entity.HabbitEntry;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

/**
 * Repository for {@link HabbitEntry} rows - the individual "this habit
 * was completed on this date" records that make up a month's checkmarks.
 */
public interface HabbitEntryDao extends JpaRepository<HabbitEntry, Long> {

    /**
     * Returns all entries for one habit that fall within a date range
     * (inclusive on both ends). Used to load a single month's checkmarks
     * for a habit: callers pass the first and last day of that month.
     *
     * @param habbit the habit to fetch entries for
     * @param start the first date to include
     * @param end the last date to include
     * @return the matching entries, in no particular order
     */
    List<HabbitEntry> findByHabbitAndDateBetween(Habbit habbit, LocalDate start, LocalDate end);

    /**
     * Deletes all entries for one habit within a date range (inclusive).
     * <p>
     * We use this to clear out a month's old checkmarks right before
     * writing the new ones, so that saving is idempotent - saving the
     * same grid twice in a row produces the same end state rather than
     * duplicate rows.
     *
     * @param habbit the habit whose entries should be cleared
     * @param start the first date to include
     * @param end the last date to include
     */
    void deleteByHabbitAndDateBetween(Habbit habbit, LocalDate start, LocalDate end);



    @Transactional
    @Modifying
    @Query("DELETE FROM HabbitEntry h WHERE h.id = :id")
    void deleteByHabbitId(@Param("id") Long id);
}
