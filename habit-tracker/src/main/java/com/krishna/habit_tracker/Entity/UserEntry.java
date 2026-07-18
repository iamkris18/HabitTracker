package com.krishna.habit_tracker.Entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Represents a person using the Habit Tracker application.
 * <p>
 * For now (before Spring Security login is wired up), a UserEntry is
 * auto-created the first time a username is seen, so that habits have
 * someone to belong to. Once real authentication is added in a later
 * phase, {@code email} and {@code password} will be populated at
 * registration time and used for login instead of the free-text
 * username that the frontend currently sends.
 * <p>
 * The {@code name} column is unique because we look users up by name
 * (see {@code UserEntryDao#findByName}) until proper login exists.
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "user_entry", uniqueConstraints = @UniqueConstraint(columnNames = "name"))
public class UserEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private String email;

    private String password;
}
