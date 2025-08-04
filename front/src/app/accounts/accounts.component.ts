import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { SidenavComponent } from '../sidenav/sidenav.component';
import { AuthService } from '../services/auth.service';

interface Account {
  id: number;
  numr: string;
  type: string;
  solde_actuel: number;
  accountKey: string; 
  codeClient: string; 
}

interface User {
  id: number;
  name: string;
  mail: string;
  phone: string;
  accounts: Account[];
}

@Component({
  selector: 'app-accounts',
  standalone: true,
  imports: [CommonModule, SidenavComponent],
  templateUrl: './accounts.component.html',
  styleUrls: ['./accounts.component.css']
})
export class AccountsComponent implements OnInit {
  user: User | null = null;
  errorMessage: string = '';
  showModal: boolean = false;
  selectedAccount: Account | null = null;

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const userId = this.authService.getUserId();

      if (!userId) {
        this.errorMessage = 'Please log in to access your accounts.';
        this.router.navigate(['/login']);
        return;
      }

      this.http.get<User>(`http://localhost:8080/api/users/${userId}`).subscribe({
        next: (user) => {
          console.log('User data:', user);
          this.user = user;
        },
        error: (error) => {
          console.error('Error fetching user:', error);
          this.user = null;
          this.errorMessage = 'Failed to load accounts. Please try again later.';
          this.router.navigate(['/login']);
        }
      });
    }
  }

  maskAccountNumber(numr: string | number): string {
    const str = numr.toString();
    return str.length > 4 ? '****' + str.slice(-4) : str;
  }

  viewDetails(accountId: number): void {
    console.log('View details for account ID:', accountId);
    const account = this.user?.accounts.find(acc => acc.id === accountId);
    if (account) {
      this.selectedAccount = account;
      this.showModal = true;
    } else {
      console.error('Account not found for ID:', accountId);
      this.errorMessage = 'Account not found.';
    }
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedAccount = null;
  }
}