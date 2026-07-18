package com.krishna.habit_tracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * What we send back to the frontend for a single habit: its stable id
 * (so the frontend could later target updates/deletes at a specific
 * habit, even though the current UI only does full-month saves), its
 * name, and which days of the requested month are checked off.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class HabitResponseDto {

    private Long id;

    private String name;

    private List<Integer> completedDays;
}
