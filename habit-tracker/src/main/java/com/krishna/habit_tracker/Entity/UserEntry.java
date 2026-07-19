package com.krishna.habit_tracker.Entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * Represents a person using the Habit Tracker application.
 * <p>
 * Two ways a UserEntry can come into existence:
 * 1. Real signup (POST /api/auth/signup) - sets name, email, AND password.
 *    This is the "real" account creation path now that basic auth exists.
 * 2. Auto-creation by the habit endpoints (see HabitServiceImpl#getOrCreateUser)
 *    for a username that's never been seen before - this ONLY sets
 *    `name`, leaving email/password null. This legacy path predates
 *    signup/login and is kept for now so the habit endpoints keep working
 *    without requiring every caller to be logged in yet; it's expected to
 *    go away once route guards make login mandatory in a later phase.
 * <p>
 * Because of path 2, {@code email} and {@code password} are NOT marked
 * {@code nullable = false} at the column level, even though the signup
 * flow always fills them in - a NOT NULL constraint here would break
 * habit creation for a username that hasn't signed up yet.
 * <p>
 * {@code name} and {@code email} are two different identities on
 * purpose: {@code name} is what the habit endpoints use to scope data
 * (kept as the email's local part, e.g. "krishna" from
 * "krishna@habitly.app", for backward compatibility with data created
 * before login existed); {@code email} is the real login identity.
 * Signing up sets both, so a signed-up user's habits are reachable
 * through both the old username-based habit endpoints and the new
 * email-based login.
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(
        name = "user_entry",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = "name"),
                @UniqueConstraint(columnNames = "email")
        }
)
public class UserEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(unique = true)
    private String email;

    private String password;

    // mappedBy = "userEntry" means Habbit.userEntry is the owning side -
    // this collection is a read-only view from the "one" side, it doesn't
    // create a new column here. cascade = ALL + orphanRemoval = true means
    // deleting a user automatically deletes all of their habits (which in
    // turn, via Habbit's own cascade, deletes all of THEIR entries too) -
    // so removing a user never leaves orphaned data behind.
    @OneToMany(mappedBy = "userEntry", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Habbit> habits = new ArrayList<>();
}
