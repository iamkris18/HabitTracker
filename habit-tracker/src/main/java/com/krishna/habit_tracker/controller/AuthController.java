package com.krishna.habit_tracker.controller;

import com.krishna.habit_tracker.dto.AuthResponseDto;
import com.krishna.habit_tracker.dto.LoginRequestDto;
import com.krishna.habit_tracker.dto.SignupRequestDto;
import com.krishna.habit_tracker.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST API for signup and login.
 * <p>
 * NOTE on scope: there is no session, cookie, or token issued here yet -
 * a successful call just returns the account's info, and the FRONTEND
 * is responsible for remembering "this person is logged in" (see
 * AuthService.ts on the Angular side). That's fine for this phase since
 * every request still passes a username in the URL for the habit
 * endpoints, but it means anyone could call the habit API for any
 * username without truly being authenticated as them - real
 * authorization (checking a token proves who's calling) is explicitly
 * planned for the next phase, alongside Spring Security and JWT.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * Creates a new account.
     *
     * @param request the new account's email and password
     * @return 201 Created with the new account's public info
     */
    @PostMapping("/signup")
    public ResponseEntity<AuthResponseDto> signup(@Valid @RequestBody SignupRequestDto request) {
        AuthResponseDto created = authService.signup(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * Logs in with an existing account's email/password.
     *
     * @param request the email and password to check
     * @return 200 OK with the account's public info
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@Valid @RequestBody LoginRequestDto request) {
        AuthResponseDto loggedIn = authService.login(request);
        return ResponseEntity.ok(loggedIn);
    }
}
