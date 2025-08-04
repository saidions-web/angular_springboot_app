import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import { SidenavComponent } from '../sidenav/sidenav.component';
import { FormsModule } from '@angular/forms';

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
  selector: 'app-transaction-history',
  standalone: true,
  imports: [CommonModule, SidenavComponent, FormsModule],
  templateUrl: './transaction-history.component.html',
  styleUrls: ['./transaction-history.component.css']
})
export class TransactionHistoryComponent implements OnInit {
  public transactions: Transaction[] = [];
  public filteredTransactions: Transaction[] = [];
  public errorMessage: string = '';
  public isLoading: boolean = false;
  public currentTime: string = '';
  public filterStartDate: string = '';
  public filterEndDate: string = '';
  public filterAmount: number | null = null;
  public filterType: string = '';
  public currentPage: number = 1;
  public itemsPerPage: number = 5;

  private userId: number | null = null;
  private readonly API_URL: string = 'http://localhost:8080';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.updateTime();

    const id = this.authService.getUserId();
    if (id !== null && !isNaN(+id)) {
      this.userId = +id;
      this.loadTransactions();
    } else {
      this.errorMessage = 'Utilisateur non connecté. Veuillez vous connecter pour voir vos transactions.';
    }
  }

  private updateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' | 2025'; // Updated to 14:33 | 2025
  }

  public loadTransactions() {
    this.errorMessage = '';
    this.isLoading = true;

    if (this.userId === null) {
      this.errorMessage = 'Utilisateur introuvable. Veuillez vous connecter.';
      this.isLoading = false;
      return;
    }

    this.http.get<{ transactions: Transaction[], message: string }>(`${this.API_URL}/api/transactions/user/${this.userId}`).subscribe({
      next: (response) => {
        this.transactions = response.transactions;
        this.filteredTransactions = [...this.transactions];
        this.isLoading = false;
        if (this.transactions.length === 0) {
          this.errorMessage = response.message || 'Aucune transaction trouvée.';
        }
        this.applyFilters();
      },
      error: (err) => {
        console.error('Erreur lors du chargement des transactions:', err);
        this.errorMessage = err.status === 404
          ? 'Utilisateur non trouvé. Veuillez vérifier votre compte.'
          : err.error?.error || 'Erreur lors du chargement des transactions. Veuillez réessayer.';
        this.transactions = [];
        this.filteredTransactions = [];
        this.isLoading = false;
      }
    });
  }

  public applyFilters() {
    this.currentPage = 1; 
    this.filteredTransactions = this.transactions.filter(t => {
      let pass = true;

      if (this.filterStartDate) {
        const transactionDate = new Date(t.date);
        const startDate = new Date(this.filterStartDate);
        pass = pass && transactionDate >= startDate;
      }

      if (this.filterEndDate) {
        const transactionDate = new Date(t.date);
        const endDate = new Date(this.filterEndDate);
        endDate.setHours(23, 59, 59, 999);
        pass = pass && transactionDate <= endDate;
      }

      if (this.filterAmount !== null) {
        pass = pass && t.montant >= this.filterAmount;
      }

      if (this.filterType) {
        pass = pass && t.transactionType === this.filterType;
      }

      return pass;
    });

    if (this.filteredTransactions.length === 0 && this.transactions.length > 0) {
      this.errorMessage = 'Aucune transaction ne correspond aux filtres sélectionnés.';
    } else {
      this.errorMessage = this.transactions.length === 0 ? 'Aucune transaction trouvée.' : '';
    }
  }

  public formatMontant(montant: number, transactionType: string): string {
    const formatted = montant.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return transactionType === 'Débit' ? `- ${formatted} TND` : `+ ${formatted} TND`;
  }

  get pagedTransactions(): Transaction[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredTransactions.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredTransactions.length / this.itemsPerPage);
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }
}