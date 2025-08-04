import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      mail: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { mail, password } = this.loginForm.value;
    this.authService.login(mail, password).subscribe({
      next: (response) => {
        if (response.message.includes('Connexion réussie')) {
          this.authService.setUserId(response.userId.toString());
          console.log('Login successful, userId stored:', response.userId);
          alert('Connexion réussie !');
          this.router.navigate(['/dashboard']);
        } else {
          console.error('Login failed:', response.message);
          alert('Identifiants incorrects : ' + response.message);
        }
      },
      error: (err) => {
        console.error('Login error:', err);
        alert('Identifiants incorrects : ' + (err.error?.message || 'Erreur serveur'));
      }
    });
  }
}