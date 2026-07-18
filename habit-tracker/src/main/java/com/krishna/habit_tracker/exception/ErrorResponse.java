package com.krishna.habit_tracker.exception;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

/**
 * The standard JSON shape every error response from this API uses, so
 * the frontend only ever needs to handle one error format regardless of
 * what went wrong.
 */
@Data
@AllArgsConstructor
public class ErrorResponse {

    private LocalDateTime timestamp;

    private int status;

    private String error;

    private String message;

    /** Field-level validation messages, e.g. "name: must not be blank". Empty for non-validation errors. */
    private List<String> details;
}
