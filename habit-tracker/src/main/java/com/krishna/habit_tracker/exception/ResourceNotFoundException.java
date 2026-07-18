package com.krishna.habit_tracker.exception;

/**
 * Thrown when something the caller asked for by id/name simply doesn't
 * exist. Mapped to an HTTP 404 by {@link GlobalExceptionHandler}.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
