package com.krishna.habit_tracker.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * What the Angular form sends when editing an existing habit. Every
 * field is optional (null = "leave unchanged") since a PUT here always
 * represents a partial update from the edit form, never a full replace -
 * the service only overwrites fields that were actually provided.
 */
@Data
public class HabitUpdateRequestDto {

    @Size(max = 40, message = "Name must be at most 40 characters")
    private String name;

    @Size(max = 30, message = "Goal must be at most 30 characters")
    private String goal;

    private String color;

    private String icon;

    private String category;

    @Pattern(regexp = "daily|weekdays|weekends|custom", message = "Frequency must be one of: daily, weekdays, weekends, custom")
    private String frequency;

    @Pattern(regexp = "checkbox|count|duration", message = "Target type must be one of: checkbox, count, duration")
    private String targetType;

    @Size(max = 500, message = "Description must be at most 500 characters")
    private String description;

    private Boolean active;
}
