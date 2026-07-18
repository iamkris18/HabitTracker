package com.krishna.habit_tracker.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

/**
 * What the frontend sends for a single habit row when saving a month's
 * data: the habit's name and which days of that month were checked off.
 * <p>
 * {@code completedDays} holds day-of-month numbers (1-31), matching the
 * shape the Angular {@code HabitTracker} component already builds today.
 * We only validate the general 1-31 range here with {@code @Min}/
 * {@code @Max}, because whether day 30 or 31 is actually valid depends on
 * *which* month this is for (e.g. February never has 30) - that check
 * needs the month/year, so it happens in the service layer instead.
 */
@Data
public class HabbitRequestDto {

    @NotBlank(message = "Habit name must not be blank")
    private String name;

    @NotNull(message = "completedDays must not be null (send an empty list if nothing is checked this month)")
    private List<@Min(1) @Max(31) Integer> completedDays;
}
