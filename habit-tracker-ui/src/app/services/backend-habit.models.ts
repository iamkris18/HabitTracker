/**
 * Shapes that mirror the Spring Boot backend's habit DTOs exactly
 * (HabitResponseDto, HabitCreateRequestDto, HabitUpdateRequestDto), so
 * HttpHabitStorageService can send/receive JSON without any renaming.
 * Kept separate from the frontend's own Habit/HabitEntry models (see
 * models/habit.model.ts) because those two shapes serve different
 * purposes: the backend DTOs are a wire format, the frontend models are
 * what the rest of the app is written against.
 */

/** Mirrors the backend's HabitResponseDto. */
export interface BackendHabitDto {
  id: number;
  name: string;
  goal: string;
  color: string;
  icon: string;
  category: string;
  frequency: string;
  targetType: string;
  description: string;
  active: boolean;
  displayOrder: number;
  createdDate: string;
  completedDays: number[];
}

/** Mirrors the backend's HabitCreateRequestDto - field-for-field identical to the frontend's HabitCreateRequest. */
export interface BackendHabitCreateDto {
  name: string;
  goal: string;
  color: string;
  icon: string;
  category: string;
  frequency: string;
  targetType: string;
  description: string;
}

/** Mirrors the backend's HabitUpdateRequestDto - all fields optional. */
export interface BackendHabitUpdateDto {
  name?: string;
  goal?: string;
  color?: string;
  icon?: string;
  category?: string;
  frequency?: string;
  targetType?: string;
  description?: string;
  active?: boolean;
}
