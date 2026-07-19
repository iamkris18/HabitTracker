package com.krishna.habit_tracker.exception;

/**
 * Thrown when a login attempt's email/password don't match. Mapped to
 * an HTTP 401 Unauthorized by {@link GlobalExceptionHandler}.
 * <p>
 * Deliberately used for BOTH "no account with that email" and "wrong
 * password" - returning the same generic message either way avoids
 * confirming to an attacker whether a given email is registered at all
 * (a small but real information leak if the two cases returned
 * different errors).
 */
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException(String message) {
        super(message);
    }
}
