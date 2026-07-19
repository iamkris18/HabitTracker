/**
 * Shapes shared with the backend's habit endpoints. These deliberately
 * mirror the Java DTOs in `com.krishna.habit_tracker.dto` field-for-field
 * (HabitRequestDto, HabitSaveRequestDto, HabitResponseDto) so the JSON
 * Angular sends/receives lines up with what Spring expects/returns
 * without any transformation layer.
 */

/** What we send for one habit row when saving a month (mirrors HabitRequestDto). */
export interface HabitRequestDto {
  name: string;
  completedDays: number[];
}

/** The full PUT body for saving a month (mirrors HabitSaveRequestDto). */
export interface HabitSaveRequestDto {
  habits: HabitRequestDto[];
}

/** What the backend returns for one habit (mirrors HabitResponseDto). */
export interface HabitResponseDto {
  id: number;
  name: string;
  completedDays: number[];
}

/** Shape of the backend's standard error body (mirrors ErrorResponse). */
export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  details: string[];
}
