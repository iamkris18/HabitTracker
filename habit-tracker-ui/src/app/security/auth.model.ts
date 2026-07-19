/**
 * Shapes shared with the backend's /api/auth endpoints. These mirror
 * the Java DTOs (SignupRequestDto, LoginRequestDto, AuthResponseDto)
 * field-for-field, so the JSON sent/received needs no transformation.
 */

export interface SignupRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

/** What the backend returns on a successful signup or login. */
export interface AuthResponse {
  id: number;
  username: string;
  email: string;
}
