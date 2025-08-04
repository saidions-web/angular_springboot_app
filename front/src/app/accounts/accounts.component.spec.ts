import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AccountsComponent } from './accounts.component';
import { PLATFORM_ID } from '@angular/core';

describe('AccountsComponent', () => {
  let component: AccountsComponent;
  let fixture: ComponentFixture<AccountsComponent>;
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
      imports: [CommonModule, HttpClientTestingModule, AccountsComponent],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    Object.defineProperty(window, 'localStorage', { value: localStorageMock, writable: true });

    fixture = TestBed.createComponent(AccountsComponent);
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

  it('should fetch user accounts on init', () => {
    const mockUser = {
      id: 352,
      name: 'Karim',
      mail: 'karim@example.com',
      phone: '1234567890',
      accounts: [
        { id: 1, numr: '12345678901234', type: 'Courant', solde_actuel: 9200 },
        { id: 2, numr: '98765432105678', type: 'Épargne', solde_actuel: 3200 }
      ]
    };

    const req = httpMock.expectOne('http://localhost:8080/api/users/352');
    expect(req.request.method).toBe('GET');
    req.flush(mockUser);

    expect(component.user).toEqual(mockUser);
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
  });

  it('should redirect to login if no userId', () => {
    (window.localStorage.getItem as jasmine.Spy).and.returnValue(null);
    fixture = TestBed.createComponent(AccountsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should display no accounts message', () => {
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
    expect(fixture.nativeElement.querySelector('p').textContent).toContain('No accounts available');
  });
});