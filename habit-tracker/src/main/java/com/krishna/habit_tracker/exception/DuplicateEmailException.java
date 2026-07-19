package com.krishna.habit_tracker.exception;

/**
 * Thrown when someone tries to sign up with an email that's already
 * registered. Mapped to an HTTP 409 Conflict by
 * {@link GlobalExceptionHandler} - the request is well-formed, it just
 * conflicts with an account that already exists.
 */
public class DuplicateEmailException extends RuntimeException {

    public DuplicateEmailException(String message) {
        super(message);
    }
}
