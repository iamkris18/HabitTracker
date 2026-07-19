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
 * or "Reading". A HABIT itself is NOT tied to a specific month or year -
 * it is a durable, reusable definition. What IS specific to a month is
 * whether the habit was completed on a given day, which is tracked
 * separately by {@link HabitEntry}.
 * <p>
 * Column notes (why each one exists):
 * - name/goal/color/icon/category/frequency/targetType/description: all
 *   the presentation fields the Angular Habit Management UI lets a user
 *   configure. These previously only existed on the frontend (in
 *   localStorage) - moving them here is what makes a habit's color,
 *   icon, etc. actually persist in the database instead of resetting on
 *   every page load.
 * - active: soft-disable flag. A habit can be turned off without losing
 *   its history, which a hard delete would destroy.
 * - displayOrder: lets a user manually reorder their habit list; sorted
 *   ascending when read back.
 * - userEntry: the owning foreign key - see the NOT NULL note below.
 * - createdAt: when the habit was first created (see onCreate()).
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "HABIT_DET_BASE", indexes = @Index(name = "IDX_HABIT_USER_ENTRY", columnList = "USER_ENTRY_ID")
)
public class Habit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @Column(name = "NAME", nullable = false)
    private String name;

    @Column(name = "GOAL", nullable = false)
    private String goal;

    @Column(name = "COLOR", nullable = false)
    private String color;

    @Column(name = "ICON", nullable = false)
    private String icon;

    @Column(name = "CATEGORY", nullable = false)
    private String category;

    @Column(name = "FREQUENCY", nullable = false)
    private String frequency;

    @Column(name = "TARGET_TYPE", nullable = false)
    private String targetType;

    @Column(name = "DESCRIPTION", length = 500)
    private String description;

    @Column(name = "ACTIVE", nullable = false)
    private boolean active = true;

    @Column(name = "DISPLAY_ORDER", nullable = false)
    private int displayOrder = 0;

    // A habit must always belong to a user, so the foreign key column is
    // marked NOT NULL - the database itself now rejects an orphaned habit,
    // rather than that being something only application code enforces.
    @ManyToOne(optional = false)
    @JoinColumn(name = "USER_ENTRY_ID", nullable = false)
    private UserEntry userEntry;

    // The date this habit was first created. updatable = false means
    // Hibernate will never overwrite it on later saves, even if the
    // field somehow got reassigned in code - it's set once, at creation,
    // by onCreate() below.
    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private LocalDate createdAt;


    // mappedBy = "HABIT" means HabitEntry.HABIT (a @ManyToOne) is the
    // owning side of this relationship - this collection is just a
    // convenient read-only view from the "one" side, it doesn't add a
    // new foreign key column. cascade = ALL + orphanRemoval = true means
    // deleting a HABIT automatically deletes all of its HabitEntry rows
    // too, so we never end up with entries pointing at a habit that no
    // longer exists.
    @OneToMany(mappedBy = "habit", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<HabitEntry> entries = new ArrayList<>();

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
