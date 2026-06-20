export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  expiration: string;
}

export interface ValidateResponse {
  username: string;
  message: string;
  validatedAt: string;
}
