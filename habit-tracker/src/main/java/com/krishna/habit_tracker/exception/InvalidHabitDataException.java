package com.krishna.habit_tracker.exception;

/**
 * Thrown when habit data is well-formed JSON but semantically invalid in
 * a way plain Bean Validation annotations can't catch on their own - for
 * example, day 30 checked off for February, which depends on knowing
 * which month/year the request is for. Mapped to an HTTP 400 by
 * {@link GlobalExceptionHandler}.
 */
public class InvalidHabitDataException extends RuntimeException {

    public InvalidHabitDataException(String message) {
        super(message);
    }
}
