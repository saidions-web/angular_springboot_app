import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { isPlatformBrowser } from '@angular/common';

@Component({ selector: 'app-sidenav', template: '' })
class SidenavStubComponent {}

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    const routerSpy = { navigate: jasmine.createSpy('navigate') };
    const localStorageMock = {
      getItem: jasmine.createSpy('getItem').and.returnValue('352'),
      setItem: jasmine.createSpy('setItem'),
      removeItem: jasmine.createSpy('removeItem'),
      clear: jasmine.createSpy('clear')
    };

    await TestBed.configureTestingModule({
      imports: [CommonModule, HttpClientTestingModule, DashboardComponent],
      declarations: [SidenavStubComponent],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    Object.defineProperty(window, 'localStorage', { value: localStorageMock, writable: true });

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch user and accounts on init', () => {
    const mockUser = {
      id: 352,
      name: 'Karim',
      mail: 'karim@example.com',
      phone: '1234567890',
      accounts: [
        { id: 1, numr: '123456789012', type: 'Compte courant', solde_actuel: 1000 },
        { id: 2, numr: '987654321098', type: 'Compte épargne', solde_actuel: 5000 }
      ]
    };

    const req = httpMock.expectOne('http://localhost:8080/api/users/352');
    expect(req.request.method).toBe('GET');
    req.flush(mockUser);

    expect(component.user).toEqual(mockUser);
    expect(component.soldeTotal).toBe('6000,00');
  });

  it('should handle API error', () => {
    const req = httpMock.expectOne('http://localhost:8080/api/users/352');
    req.flush('Error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    expect(component.user).toBeNull();
    expect(component.soldeTotal).toBe('0,00');
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should redirect to login if no userId in localStorage', () => {
    (window.localStorage.getItem as jasmine.Spy).and.returnValue(null);
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should display user name', () => {
    const mockUser = {
      id: 352,
      name: 'Karim',
      mail: 'karim@example.com',
      phone: '1234567890',
      accounts: []
    };
    const req = httpMock.expectOne('http://localhost:8080/api/users/352');
    req.flush(mockUser);
    fixture.detectChanges();
    const element = fixture.nativeElement.querySelector('.username');
    expect(element.textContent).toContain('Karim');
  });

  it('should display accounts when available', () => {
    const mockUser = {
      id: 352,
      name: 'Karim',
      mail: 'karim@example.com',
      phone: '1234567890',
      accounts: [
        { id: 1, numr: '123456789012', type: 'Compte courant', solde_actuel: 1000 }
      ]
    };
    const req = httpMock.expectOne('http://localhost:8080/api/users/352');
    req.flush(mockUser);
    fixture.detectChanges();
    const accountElements = fixture.nativeElement.querySelectorAll('.account');
    expect(accountElements.length).toBe(1);
    expect(accountElements[0].textContent).toContain('Compte courant (****9012)');
  });

  it('should display no accounts message when accounts are empty', () => {
    const mockUser = {
      id: 352,
      name: 'Karim',
      mail: 'karim@example.com',
      phone: '1234567890',
      accounts: []
    };
    const req = httpMock.expectOne('http://localhost:8080/api/users/352');
    req.flush(mockUser);
    fixture.detectChanges();
    const noAccounts = fixture.nativeElement.querySelector('p');
    expect(noAccounts.textContent).toContain('No accounts available.');
  });
});