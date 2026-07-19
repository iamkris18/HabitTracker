package com.krishna.habit_tracker.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import jakarta.validation.ConstraintViolationException;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Catches exceptions thrown anywhere in the controller layer and turns
 * them into consistent {@link ErrorResponse} JSON bodies with the right
 * HTTP status code, instead of letting Spring's default (and much less
 * useful) error page/JSON leak out.
 * <p>
 * {@code @RestControllerAdvice} is Spring's way of applying this handling
 * globally, to every {@code @RestController} in the application, without
 * each controller needing its own try/catch blocks.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /**
     * Handles {@code @Valid} request body failures (e.g. a blank habit
     * name) and returns a 400 with one message per invalid field.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationErrors(MethodArgumentNotValidException ex) {
        List<String> details = ex.getBindingResult().getFieldErrors().stream()
                .map(fieldError -> fieldError.getField() + ": " + fieldError.getDefaultMessage())
                .toList();

        ErrorResponse body = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.BAD_REQUEST.value(),
                "Validation Failed",
                "One or more fields are invalid",
                details
        );
        return ResponseEntity.badRequest().body(body);
    }

    /**
     * Handles invalid path/query parameters (e.g. month = 13), which
     * Spring reports as constraint violations rather than the
     * validation exception above.
     */
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(ConstraintViolationException ex) {
        ErrorResponse body = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.BAD_REQUEST.value(),
                "Invalid Request",
                ex.getMessage(),
                List.of()
        );
        return ResponseEntity.badRequest().body(body);
    }

    /**
     * Handles our own {@link InvalidHabitDataException}, thrown for
     * semantic problems Bean Validation can't express, such as day 30
     * being checked for February.
     */
    @ExceptionHandler(InvalidHabitDataException.class)
    public ResponseEntity<ErrorResponse> handleInvalidHabitData(InvalidHabitDataException ex) {
        ErrorResponse body = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.BAD_REQUEST.value(),
                "Invalid Habit Data",
                ex.getMessage(),
                List.of()
        );
        return ResponseEntity.badRequest().body(body);
    }

    /**
     * Handles {@link DuplicateEmailException} - signing up with an email
     * that's already registered.
     */
    @ExceptionHandler(DuplicateEmailException.class)
    public ResponseEntity<ErrorResponse> handleDuplicateEmail(DuplicateEmailException ex) {
        ErrorResponse body = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.CONFLICT.value(),
                "Email Already Registered",
                ex.getMessage(),
                List.of()
        );
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    /**
     * Handles {@link InvalidCredentialsException} - a login attempt with
     * an email/password combination that doesn't match any account.
     */
    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<ErrorResponse> handleInvalidCredentials(InvalidCredentialsException ex) {
        ErrorResponse body = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.UNAUTHORIZED.value(),
                "Invalid Credentials",
                ex.getMessage(),
                List.of()
        );
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
    }

    /**
     * Handles {@link DuplicateHabitException} - trying to create/rename a
     * habit to a name that already exists for that user.
     */
    @ExceptionHandler(DuplicateHabitException.class)
    public ResponseEntity<ErrorResponse> handleDuplicateHabit(DuplicateHabitException ex) {
        ErrorResponse body = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.CONFLICT.value(),
                "Duplicate Habit",
                ex.getMessage(),
                List.of()
        );
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    /**
     * Handles {@link ResourceNotFoundException}, returning a 404 so the
     * frontend can distinguish "nothing there yet" from a real error.
     */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException ex) {
        ErrorResponse body = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.NOT_FOUND.value(),
                "Not Found",
                ex.getMessage(),
                List.of()
        );
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    /**
     * Handles violations of database-level constraints - most notably
     * the unique (habit, date) constraint on HabitEntry, which exists
     * precisely to make duplicate entries impossible even if application
     * code ever has a bug. Reported as 409 Conflict, since the request
     * itself was well-formed but conflicts with data already stored.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleDataIntegrityViolation(DataIntegrityViolationException ex) {
        log.warn("Data integrity violation: {}", ex.getMessage());
        ErrorResponse body = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.CONFLICT.value(),
                "Conflict",
                "This operation conflicts with existing data (e.g. a duplicate entry).",
                List.of()
        );
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    /**
     * Catch-all safety net for anything unexpected. The response body
     * deliberately does NOT include the exception's own message or stack
     * trace, since that could leak internal implementation details to
     * the client - instead we log the full exception server-side so it's
     * still visible for debugging.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUnexpected(Exception ex) {
        log.error("Unexpected error handling request", ex);
        ErrorResponse body = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "Internal Server Error",
                "Something went wrong. Please try again later.",
                List.of()
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}
