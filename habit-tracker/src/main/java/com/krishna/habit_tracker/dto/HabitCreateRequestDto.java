package com.krishna.habit_tracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * What the Angular Habit Management form sends when creating a new
 * habit. Every field here mirrors the frontend's HabitCreateRequest
 * interface exactly, so no mapping/renaming is needed on either side.
 * <p>
 * {@code frequency}/{@code targetType} are validated with
 * {@code @Pattern} against the exact set of lowercase values the
 * frontend's TypeScript union types allow (e.g. 'daily' | 'weekdays' |
 * ...) - this catches a typo'd or unexpected value at the API boundary
 * with a clear 400, instead of silently saving bad data.
 */
@Data
public class HabitCreateRequestDto {

    @NotBlank(message = "Name is required")
    @Size(max = 40, message = "Name must be at most 40 characters")
    private String name;

    @NotBlank(message = "Goal is required")
    @Size(max = 30, message = "Goal must be at most 30 characters")
    private String goal;

    @NotBlank(message = "Color is required")
    private String color;

    @NotBlank(message = "Icon is required")
    private String icon;

    @NotBlank(message = "Category is required")
    private String category;

    @NotBlank(message = "Frequency is required")
    @Pattern(regexp = "daily|weekdays|weekends|custom", message = "Frequency must be one of: daily, weekdays, weekends, custom")
    private String frequency;

    @NotBlank(message = "Target type is required")
    @Pattern(regexp = "checkbox|count|duration", message = "Target type must be one of: checkbox, count, duration")
    private String targetType;

    @Size(max = 500, message = "Description must be at most 500 characters")
    private String description;
}
