import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { SidenavComponent } from './sidenav/sidenav.component';
import { RegisterComponent } from './register/register.component';
import { AccountsComponent } from './accounts/accounts.component';
import { TransactionHistoryComponent } from './transaction-history/transaction-history.component';
import { TransferComponent } from './transfer/transfer.component';
import { ProfileComponent } from './profile/profile.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'account', component: AccountsComponent },    
  { path: 'register', component: RegisterComponent },
   { path: 'transfer', component: TransferComponent },
      { path: 'profile', component: ProfileComponent },

  { path: 'transaction-history', component: TransactionHistoryComponent },
  { path: '', redirectTo: '/login', pathMatch: 'full' }
];
