package com.krishna.habit_tracker.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * What the Angular Signup form sends. {@code @Email} checks the address
 * LOOKS like an email (has an @ and a domain) - it does not verify the
 * address actually exists or is reachable, that would need sending a
 * real confirmation email, which is out of scope for this basic flow.
 */
@Data
public class SignupRequestDto {

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
}
