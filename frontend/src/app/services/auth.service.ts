import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse, ValidateResponse } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = 'http://localhost:5000/api/auth';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USERNAME_KEY = 'auth_username';

  constructor(private http: HttpClient) {}

  /** Envía credenciales al backend y guarda token + username en localStorage */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        localStorage.setItem(this.TOKEN_KEY, response.token);
        localStorage.setItem(this.USERNAME_KEY, response.username);
      })
    );
  }

  /** Llama al endpoint protegido para validar la sesión activa */
  validateSession(): Observable<ValidateResponse> {
    return this.http.get<ValidateResponse>(`${this.apiUrl}/validate`);
  }

  /** Elimina el token y el nombre del usuario del localStorage */
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USERNAME_KEY);
  }

  /** Devuelve el token JWT almacenado */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /** Devuelve el nombre del usuario almacenado */
  getUsername(): string | null {
    return localStorage.getItem(this.USERNAME_KEY);
  }

  /** Indica si hay una sesión activa (token presente) */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
