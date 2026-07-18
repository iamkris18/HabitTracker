package com.krishna.habit_tracker.dao;

import com.krishna.habit_tracker.Entity.Habbit;
import com.krishna.habit_tracker.Entity.UserEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for {@link Habbit} definitions (the habit names themselves,
 * not their day-by-day completion - see {@link HabbitEntryDao} for that).
 */
public interface HabbitDao extends JpaRepository<Habbit, Long> {

    /**
     * Returns every habit that belongs to the given user, regardless of
     * which month they were created in - habits are reusable across
     * months by design (see the class comment on {@link Habbit}).
     *
     * @param userEntry the owning user
     * @return all habits belonging to that user
     */
    List<Habbit> findByUserEntry(UserEntry userEntry);

    /**
     * Finds a specific habit belonging to a user by name, ignoring case
     * and surrounding whitespace differences. Used when saving a month's
     * data to decide whether to reuse an existing habit or create a new
     * one, so that typing "Reading" one month and "reading" the next
     * doesn't create two separate habits by mistake.
     *
     * @param userEntry the owning user
     * @param name the habit name to search for
     * @return the matching habit, or an empty Optional if none exists yet
     */
    Optional<Habbit> findByUserEntryAndNameIgnoreCase(UserEntry userEntry, String name);
}
