package com.krishna.habit_tracker.Entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Represents a single habit definition owned by a user, e.g. "Exercise"
 * or "Reading". A Habbit itself is NOT tied to a specific month or year -
 * it is a durable, reusable definition. What IS specific to a month is
 * whether the habit was completed on a given day, which is tracked
 * separately by {@link HabbitEntry}.
 * <p>
 * Keeping the habit name persistent across months (rather than recreating
 * it every time the frontend grid is saved) means a user's habit list
 * stays consistent as they move between months, and their history isn't
 * lost when a month has no checked days for a habit.
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Habbit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @ManyToOne
    private UserEntry userEntry;
}
