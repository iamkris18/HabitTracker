package com.krishna.habit_tracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * What signup/login return on success: enough for the frontend to know
 * who's logged in. {@code username} is the same value the habit
 * endpoints use to scope data (the email's local part) - the frontend
 * already derives this itself today, but returning it explicitly here
 * means the frontend doesn't have to guess/recompute it, and it stays
 * correct if that derivation rule ever changes.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponseDto {

    private Long id;
    private String username;
    private String email;
}
