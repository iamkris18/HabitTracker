import { Routes } from '@angular/router';
import { LoginComponent } from './login-component/login-component';
import { SignupComponent } from './signup-component/signup-component';
import { WelcomeComponent } from './welcome-component/welcome-component';
import { ErrorComponent } from './error-component/error-component';
import { HabitTracker } from './habit-tracker/habit-tracker';
import { LogoutComponent } from './logout-component/logout-component';
import { Dashboard } from './dashboard/dashboard';
import { Habits } from './habits/habits';

export const routes: Routes = [
    { path:'',component: WelcomeComponent },
    { path:'login',component: LoginComponent },
    { path:'signup',component: SignupComponent },
    { path:'dashboard',component: Dashboard },
    { path:'habits',component: Habits },
    { path:'habit-tracker/:username',component:HabitTracker},
    { path:'logout',component:LogoutComponent},
    { path:'**',component: ErrorComponent }
];
