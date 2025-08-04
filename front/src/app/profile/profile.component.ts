import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SidenavComponent } from '../sidenav/sidenav.component';

interface User {
  id: number;
  name: string;
  mail: string;
  cin: string;
  clientCode: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, SidenavComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  isLoading: boolean = false;
  errorMessage: string = '';
  timeInfo: string = '11:04 | 2025'; 
  private readonly API_URL: string = 'http://localhost:8080';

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

    this.loadUserProfile(userId);
  }

  private loadUserProfile(userId: string): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<User>(`${this.API_URL}/api/users/${userId}`).subscribe({
      next: (user) => {
        this.user = user;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching user profile:', error);
        this.errorMessage = error.status === 404
          ? 'Utilisateur non trouvé. Veuillez vérifier votre compte.'
          : 'Erreur lors du chargement du profil. Veuillez réessayer.';
        this.user = null;
        this.isLoading = false;
        this.router.navigate(['/login']);
      }
    });
  }

 
}