package com.krishna.habit_tracker.exception;

/**
 * Thrown when a user tries to create (or rename, via update) a habit to
 * a name that already exists for them (case-insensitive). Mapped to an
 * HTTP 409 Conflict by {@link GlobalExceptionHandler} - the request is
 * well-formed, it just conflicts with data that already exists.
 */
public class DuplicateHabitException extends RuntimeException {

    public DuplicateHabitException(String message) {
        super(message);
    }
}
