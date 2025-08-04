import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { SidenavComponent } from '../sidenav/sidenav.component';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';

interface Account {
  id: number;
  numr: string;
  type: string;
  solde_actuel: number;
}

interface User {
  id: number;
  name: string;
  mail: string;
  phone: string;
  accounts: Account[];
}

interface Transaction {
  id: number;
  date: string;
  libelle: string;
  montant: number;
  transactionType: 'Débit' | 'Crédit';
  sourceNumr: string;
  destinationNumr: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, SidenavComponent, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  user: User | null = null;
  soldeTotal: string = '0,00';
  timeInfo: string = '';
  recentTransactions: Transaction[] = [];
    selectedImageUrl: string | null = localStorage.getItem('profilePicture') || null;


  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const userId = this.authService.getUserId();

    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    this.updateTimeInfo();

    // Fetch user data
    this.http.get<User>(`http://localhost:8080/api/users/${userId}`).subscribe({
      next: (user) => {
        this.user = user;
        this.calculateTotalBalance();
      },
      error: (error) => {
        console.error('Error fetching user:', error);
        this.user = null;
        this.soldeTotal = '0,00';
        this.router.navigate(['/login']);
      }
    });

    this.http.get<{ transactions: Transaction[], message: string }>(`http://localhost:8080/api/transactions/user/${userId}`).subscribe({
      next: (response) => {
        this.recentTransactions = response.transactions
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 3);
      },
      error: (error) => {
        console.error('Error fetching transactions:', error);
        this.recentTransactions = [];
      }
    });

    setInterval(() => this.updateTimeInfo(), 60000);
  }

  private calculateTotalBalance(): void {
    if (this.user?.accounts) {
      const total = this.user.accounts.reduce((sum, account) => sum + account.solde_actuel, 0);
      this.soldeTotal = total.toFixed(2).replace('.', ',');
    }
  }

  private updateTimeInfo(): void {
    const now = new Date();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const hours = now.getHours().toString().padStart(2, '0');
    const year = now.getFullYear();
    this.timeInfo = `${hours}:${minutes} | ${year}`;
  }

  maskAccountNumber(numr: string | number): string {
    const str = numr.toString();
    return str.length > 4 ? '****' + str.slice(-4) : str;
  }

  formatMontant(montant: number, transactionType: string): string {
    const formatted = montant.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return transactionType === 'Débit' ? `- ${formatted} TND` : `+ ${formatted} TND`;
  }
}