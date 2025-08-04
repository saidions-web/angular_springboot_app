import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidenavComponent } from '../sidenav/sidenav.component';
import { catchError, retry, throwError } from 'rxjs';

interface Account {
  id: number;
  numr: string;
  balance: number;
}

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SidenavComponent],
  templateUrl: './transfer.component.html',
  styleUrls: ['./transfer.component.css']
})
export class TransferComponent implements OnInit {
  transferForm: FormGroup;
  userId: number | null = null;
  accounts: Account[] = [];
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;
  private readonly API_URL: string = 'http://localhost:8080';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private authService: AuthService,
    private router: Router
  ) {
    this.transferForm = this.fb.group({
      sourceNumr: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      destinationNumr: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      accountKey: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
      amount: [0, [Validators.required, Validators.min(0.01)]]
    });
  }

  ngOnInit(): void {
    const id = this.authService.getUserId();
    console.log('User ID from authService:', id);

    if (id === null || isNaN(+id)) {
      this.errorMessage = 'Utilisateur non connecté. Veuillez vous connecter.';
      this.router.navigate(['/login']);
      return;
    }

    this.userId = +id;
    this.loadUserAccounts();
  }

  loadUserAccounts(): void {
    if (this.userId === null) {
      this.errorMessage = 'Utilisateur introuvable. Veuillez vous connecter.';
      this.router.navigate(['/login']);
      return;
    }

    this.isLoading = true;
    const url = `${this.API_URL}/api/accounts/user/${this.userId}`;
    console.log('Fetching accounts from:', url);

    this.http.get<Account[]>(url).pipe(
      retry(2),
      catchError((err: HttpErrorResponse) => {
        console.error('Error fetching accounts:', err);
        this.errorMessage = err.error?.message || 'Erreur lors de la vérification des comptes. Vous pouvez continuer avec un numéro de compte valide.';
        this.isLoading = false;
        return throwError(() => err);
      })
    ).subscribe({
      next: (accounts) => {
        console.log('Accounts received from API:', accounts);
        this.accounts = accounts;
        this.isLoading = false;
        if (accounts.length === 0) {
          this.errorMessage = 'Aucun compte trouvé pour cet utilisateur. Veuillez entrer un numéro de compte valide.';
        }
      }
    });
  }

  retryLoadAccounts(): void {
    this.errorMessage = '';
    this.loadUserAccounts();
  }

  onSubmit(): void {
    if (this.transferForm.invalid) {
      this.errorMessage = 'Veuillez remplir correctement tous les champs.';
      this.transferForm.markAllAsTouched();
      console.log('Form errors:', this.transferForm.errors);
      return;
    }

    if (this.userId === null) {
      this.errorMessage = 'Utilisateur non connecté.';
      this.router.navigate(['/login']);
      return;
    }

    const sourceNumr = this.transferForm.value.sourceNumr;
    if (this.accounts.length > 0 && !this.accounts.some(account => account.numr === sourceNumr)) {
      this.errorMessage = 'Le compte source n\'est pas associé à votre utilisateur.';
      return;
    }

    const payload = {
      userId: this.userId,
      sourceNumr: this.transferForm.value.sourceNumr,
      destinationNumr: this.transferForm.value.destinationNumr,
      accountKey: this.transferForm.value.accountKey,
      amount: this.transferForm.value.amount
    };

    console.log('Submitting transfer payload:', payload);

    this.isLoading = true;
    this.http.post<{ message: string }>(`${this.API_URL}/api/accounts/transfer`, payload).subscribe({
      next: (res) => {
        this.successMessage = res.message || 'Virement effectué avec succès.';
        this.errorMessage = '';
        this.transferForm.reset();
        this.isLoading = false;
        this.loadUserAccounts();
      },
      error: (err: HttpErrorResponse) => {
        console.error('Transfer error:', err);
        this.errorMessage = err.error?.message || 'Erreur lors du virement. Veuillez réessayer.';
        this.successMessage = '';
        this.isLoading = false;
      }
    });
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}