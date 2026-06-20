import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ValidateResponse } from '../../models/auth.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  username = signal('');
  sessionInfo = signal<ValidateResponse | null>(null);
  validating = signal(false);
  sessionError = signal('');
  sessionValidated = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Nombre almacenado en localStorage (disponible sin llamar al backend)
    this.username.set(this.authService.getUsername() ?? 'Usuario');
  }

  /** Valida la sesión contra el endpoint protegido del backend */
  validateSession(): void {
    this.validating.set(true);
    this.sessionError.set('');
    this.sessionValidated.set(false);

    this.authService.validateSession().subscribe({
      next: (data) => {
        this.sessionInfo.set(data);
        this.sessionValidated.set(true);
        this.validating.set(false);
      },
      error: (err) => {
        this.sessionError.set(
          err.status === 401
            ? 'Sesión expirada. Por favor inicia sesión de nuevo.'
            : 'Error al validar la sesión.'
        );
        this.validating.set(false);
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
