package com.krishna.habit_tracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

/**
 * What we send back to the frontend for a single habit: every field the
 * Habit Management UI needs to render a card/row (name, goal, color,
 * icon, etc.) plus which days of the requested month are checked off.
 * <p>
 * Extended to carry the full set of presentation fields (previously
 * only {@code id}/{@code name}/{@code completedDays} were returned) so
 * the frontend never has to fall back to a locally-guessed color/icon -
 * whatever was actually saved is what comes back.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class HabitResponseDto {

    private Long id;
    private String name;
    private String goal;
    private String color;
    private String icon;
    private String category;
    private String frequency;
    private String targetType;
    private String description;
    private boolean active;
    private int displayOrder;
    private LocalDate createdDate;

    /** Day-of-month numbers (1-31) completed for the month this response was requested for. Empty when not month-scoped. */
    private List<Integer> completedDays;
}
