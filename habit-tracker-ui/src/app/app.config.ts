import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';
import { HabitStorageService } from './services/habit-storage.service';
import { HttpHabitStorageService } from './services/http-habit-storage.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    // Habit data now comes from the real Spring Boot + H2 backend.
    // LocalHabitStorageService (services/local-habit-storage.service.ts)
    // is kept in the project, unused, as a reference for the pattern -
    // this is still the ONLY line that needed to change to make that
    // swap, which is the whole point of depending on the abstract
    // HabitStorageService type everywhere else.
    { provide: HabitStorageService, useClass: HttpHabitStorageService },
  ]
};
