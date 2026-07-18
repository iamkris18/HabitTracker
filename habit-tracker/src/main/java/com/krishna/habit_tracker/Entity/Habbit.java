package com.krishna.habit_tracker.Entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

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
@Table(
        name = "habbit",
        // Speeds up HabbitDao#findByUserEntry, which runs on every request
        // (loading a user's habit list is the first step of every save/read).
        indexes = @Index(name = "idx_habbit_user_entry", columnList = "user_entry_id")
)
public class Habbit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    // A habit must always belong to a user, so the foreign key column is
    // marked NOT NULL - the database itself now rejects an orphaned habit,
    // rather than that being something only application code enforces.
    @ManyToOne(optional = false)
    @JoinColumn(name = "user_entry_id", nullable = false)
    private UserEntry userEntry;

    // The date this habit was first created. updatable = false means
    // Hibernate will never overwrite it on later saves, even if the
    // field somehow got reassigned in code - it's set once, at creation,
    // by onCreate() below. Kept for future features like "% completed
    // since this habit started".
    @Column(nullable = false, updatable = false)
    private LocalDate createdAt;

    // mappedBy = "habbit" means HabitEntry.habbit (a @ManyToOne) is the
    // owning side of this relationship - this collection is just a
    // convenient read-only view from the "one" side, it doesn't add a
    // new foreign key column. cascade = ALL + orphanRemoval = true means
    // deleting a Habbit automatically deletes all of its HabitEntry rows
    // too, so we never end up with entries pointing at a habit that no
    // longer exists.
    @OneToMany(mappedBy = "habbit", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<HabbitEntry> entries = new ArrayList<>();

    /**
     * Stamps {@code createdAt} with today's date the first time this
     * habit is saved. A {@code @PrePersist} hook runs automatically right
     * before the INSERT, so callers never need to remember to set this
     * themselves.
     */
    @PrePersist
    private void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDate.now();
        }
    }
}
