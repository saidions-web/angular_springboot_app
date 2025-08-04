import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

interface User {
  name: string;
  mail: string;
  cin: string;
  password: string;
  clientCode: string;
  accounts: any[];
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  public registerForm: FormGroup;
  public message: string = '';

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router) {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      mail: ['', [Validators.required, Validators.email]],
      cin: ['', Validators.required],
      clientCode: ['', [Validators.required, Validators.pattern('^.{9}$')]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]]
    }, { validators: this.passwordMatchValidator });
  }

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  public onSubmit() {
    this.registerForm.markAllAsTouched();
    if (this.registerForm.valid) {
      const user: User = {
        name: this.registerForm.value.name.trim(),
        mail: this.registerForm.value.mail.trim(),
        cin: this.registerForm.value.cin.trim(),
        clientCode: this.registerForm.value.clientCode.trim(),
        password: this.registerForm.value.password,
        accounts: []
      };

      this.http.post('http://localhost:8080/api/users', user, { responseType: 'text' }).subscribe({
        next: (response) => {
          this.message = response;
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 1500);
        },
        error: (err) => this.message = err.error
      });
    } else {
      this.message = 'Veuillez corriger les erreurs dans le formulaire.';
    }
  }
}