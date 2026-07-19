package com.krishna.habit_tracker.dao;

import com.krishna.habit_tracker.Entity.UserEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repository for {@link UserEntry}. Extending {@link JpaRepository} gives
 * us CRUD methods (save, findById, delete, etc.) for free - Spring Data
 * generates the implementation at runtime, so we only need to declare the
 * extra lookup method we actually need.
 */
public interface UserEntryDao extends JpaRepository<UserEntry, Long> {

    /**
     * Finds a user by their username.
     * <p>
     * Spring Data derives the query from the method name itself
     * (no SQL/JPQL needed): "findBy" + "Name" becomes
     * {@code WHERE name = ?}.
     *
     * @param name the username to search for
     * @return the matching user, or an empty Optional if none exists yet
     */
    Optional<UserEntry> findByName(String name);

    /**
     * Finds a user by their email - this is how login and signup's
     * duplicate-email check both work, since email (not the free-text
     * "name" used by the habit endpoints) is the real login identity.
     *
     * @param email the email to search for
     * @return the matching user, or an empty Optional if no account uses that email
     */
    Optional<UserEntry> findByEmail(String email);
}
