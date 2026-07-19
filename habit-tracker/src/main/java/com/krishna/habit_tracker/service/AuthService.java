package com.krishna.habit_tracker.service;

import com.krishna.habit_tracker.dto.AuthResponseDto;
import com.krishna.habit_tracker.dto.LoginRequestDto;
import com.krishna.habit_tracker.dto.SignupRequestDto;

/**
 * Business logic for signup and login. Kept as its own service (rather
 * than folded into HabitService) because it's a different concern -
 * "who is this person" is separate from "what habits do they have".
 * <p>
 * IMPORTANT (temporary, current-phase-only): passwords are stored and
 * compared as PLAIN TEXT. There is no hashing (e.g. BCrypt) yet. This is
 * intentional for this phase, per the current scope - a real app must
 * never store plain-text passwords. Password hashing is explicitly
 * planned for the next phase, alongside Spring Security and JWT.
 */
public interface AuthService {

    /**
     * Creates a new account. Rejects an email that's already registered
     * with a 409, rather than silently overwriting or merging accounts.
     *
     * @param request the new account's email and password
     * @return the created account's public info (never the password)
     */
    AuthResponseDto signup(SignupRequestDto request);

    /**
     * Verifies an email/password pair against a stored account.
     *
     * @param request the email and password to check
     * @return the matched account's public info
     * @throws com.krishna.habit_tracker.exception.InvalidCredentialsException if the email isn't registered or the password doesn't match
     */
    AuthResponseDto login(LoginRequestDto request);
}
