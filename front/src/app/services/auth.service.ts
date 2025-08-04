import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userId: string | null = null;
  private readonly API_URL: string = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  private isLocalStorageAvailable(): boolean {
    try {
      return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
    } catch (e) {
      return false;
    }
  }

  setUserId(id: string): void {
    this.userId = id;
    if (this.isLocalStorageAvailable()) {
      localStorage.setItem('userId', id);
    }
  }

  getUserId(): string | null {
    if (this.isLocalStorageAvailable()) {
      return localStorage.getItem('userId') || this.userId;
    }
    return this.userId;
  }

  isLoggedIn(): boolean {
    return this.getUserId() !== null;
  }

  logout(): void {
    this.userId = null;
    if (this.isLocalStorageAvailable()) {
      localStorage.removeItem('userId');
    }
  }

  login(mail: string, password: string): Observable<{ message: string; userId: number }> {
    return this.http.post<{ message: string; userId: number }>(`${this.API_URL}/api/users/login`, { mail, password });
  }
}