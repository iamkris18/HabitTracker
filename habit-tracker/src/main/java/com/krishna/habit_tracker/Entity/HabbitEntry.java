package com.krishna.habit_tracker.Entity;

import com.krishna.habit_tracker.Enums.Status;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

/**
 * Records the outcome of one habit on one specific calendar date.
 * <p>
 * This is what actually makes the app "month aware": because {@code date}
 * is a full {@link LocalDate} (not just a day-of-month number), entries
 * for, say, 5 Feb 2025 and 5 Feb 2026 are naturally distinct rows in the
 * database - there's no risk of one month's data overwriting another's,
 * which was the root cause of the bug in the old localStorage-based
 * frontend implementation (its cache key only included the month name).
 * <p>
 * Currently only {@link Status#COMPLETED} entries are ever created - the
 * UI only offers a checkbox, so an "unchecked" day simply has no
 * HabbitEntry row at all, rather than an explicit MISSED one. The MISSED
 * status is kept in the enum for a future feature (e.g. explicitly
 * marking a day as skipped rather than just empty).
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class HabbitEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Habbit habbit;

    private LocalDate date;

    @Enumerated(EnumType.STRING)
    private Status status;

    @ManyToOne
    private UserEntry userEntry;
}
