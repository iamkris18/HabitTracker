package com.krishna.habit_tracker.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * What the Angular Login form sends. No @Size on password here (unlike
 * SignupRequestDto) - if someone typed a 3-character password, the
 * right response is still "incorrect email or password", the same as
 * any other wrong guess, not a validation error singling out the length.
 */
@Data
public class LoginRequestDto {

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;
}
