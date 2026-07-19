package com.krishna.habit_tracker.service;

import com.krishna.habit_tracker.Entity.UserEntry;
import com.krishna.habit_tracker.dao.UserEntryDao;
import com.krishna.habit_tracker.dto.AuthResponseDto;
import com.krishna.habit_tracker.dto.LoginRequestDto;
import com.krishna.habit_tracker.dto.SignupRequestDto;
import com.krishna.habit_tracker.exception.DuplicateEmailException;
import com.krishna.habit_tracker.exception.InvalidCredentialsException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserEntryDao userEntryDao;

    /** {@inheritDoc} */
    @Override
    @Transactional
    public AuthResponseDto signup(SignupRequestDto request) {
        String email = request.getEmail().trim().toLowerCase();

        userEntryDao.findByEmail(email).ifPresent(existing -> {
            throw new DuplicateEmailException("An account with this email already exists.");
        });

        // `name` is the username the habit endpoints use to scope data,
        // kept as the email's local part for backward compatibility with
        // how usernames worked before login existed (see the class
        // comment on UserEntry for the full explanation).
        String derivedUsername = deriveUsername(email);

        // Rare edge case: two different emails whose local part is
        // identical (e.g. "krishna@gmail.com" and "krishna@habitly.app")
        // would collide on `name`, which is a unique column. Checked
        // explicitly here so this fails with a clear message instead of
        // a raw database constraint violation.
        userEntryDao.findByName(derivedUsername).ifPresent(existing -> {
            throw new DuplicateEmailException("This email conflicts with an existing account. Please contact support.");
        });

        UserEntry user = new UserEntry();
        user.setEmail(email);
        user.setName(derivedUsername);
        // Plain text for now - see the class-level warning on AuthService.
        user.setPassword(request.getPassword());

        UserEntry saved = userEntryDao.save(user);
        return toResponseDto(saved);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional(readOnly = true)
    public AuthResponseDto login(LoginRequestDto request) {
        String email = request.getEmail().trim().toLowerCase();

        UserEntry user = userEntryDao.findByEmail(email)
                // Same message for "no such email" as for "wrong password" below -
                // see InvalidCredentialsException's class comment for why.
                .orElseThrow(() -> new InvalidCredentialsException("Incorrect email or password."));

        if (user.getPassword() == null || !user.getPassword().equals(request.getPassword())) {
            throw new InvalidCredentialsException("Incorrect email or password.");
        }

        return toResponseDto(user);
    }

    /** Takes the part before the @ symbol, e.g. "krishna" from "krishna@habitly.app". */
    private String deriveUsername(String email) {
        int atIndex = email.indexOf('@');
        return atIndex > 0 ? email.substring(0, atIndex) : email;
    }

    private AuthResponseDto toResponseDto(UserEntry user) {
        return new AuthResponseDto(user.getId(), user.getName(), user.getEmail());
    }
}
