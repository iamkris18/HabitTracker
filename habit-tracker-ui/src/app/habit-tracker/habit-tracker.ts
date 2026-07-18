import { Component, OnInit ,inject} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Habit,Months } from './Habit';
import { AuthService } from '../security/auth.service';
import { HelloWorldApiService } from '../api/HelloWorldApiService';

import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-habit-tracker',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './habit-tracker.html',
  styleUrl: './habit-tracker.css'
})
export class HabitTracker implements OnInit {

  constructor(private route: ActivatedRoute,public authService: AuthService) {}

    private helloWorldApi = inject(HelloWorldApiService);
    
  private http = inject(HttpClient);

  username = '';
  selectedMonth = '';

  months = Months;

  days = Array.from({ length: 31 }, (_, i) => i + 1);

  habits: Habit[] = this.createEmptyHabits();
 
  ngOnInit(): void {
    this.username = this.route.snapshot.params['username'];

    console.log('================================');
    console.log('Habit Tracker Loaded');
    console.log('Username:', this.username);
    console.log('================================');

    console.log('auth' , this.authService.isAuthenticated())
  }

  private createEmptyHabits(): Habit[] {
    return Array.from({ length: 10 }, () => ({
      name: '',
      days: Array(31).fill(false)
    }));
  }

  private getStorageKey(): string {
    return `habitTracker_${this.username}_${this.selectedMonth}`;
  }


  save(): void {

    if (!this.selectedMonth) {
      alert('Please select a month');
      return;
    }

    const habitsToSave = this.habits
      .filter(h => h.name.trim() !== '')
      .map(h => ({
        name: h.name.trim(),
        completedDays: h.days
          .map((checked, index) => checked ? index + 1 : null)
          .filter(day => day !== null)
      }));

    const key = this.getStorageKey();

    console.log('================================');
    console.log('Saving Habit Data');
    console.log('Key:', key);
    console.log('Payload:', habitsToSave);
    console.log('================================');

    localStorage.setItem(
      key,
      JSON.stringify(habitsToSave)
    );

    // this.helloWorldApi.callSaveHabbitApi(habitsToSave);

console.log('Before API');

const request = {
  habits: habitsToSave
};

const monthNumber = Months.indexOf(this.selectedMonth) + 1;

this.helloWorldApi.callSaveHabbitApi(request, this.username,monthNumber).subscribe({
  next: res => console.log(res),
  error: err => console.error(err)
}); 

console.log('After API');
 
    console.log('Data Saved Successfully');
  } 

async onMonthChange() { 
    if (!this.selectedMonth) {
    this.habits = this.createEmptyHabits();
    return;
  }

  await this.loadHabits();
  this.habits;
  return;
}

async loadHabits() {

  const key = this.getStorageKey();

  const data = localStorage.getItem('key');

  // Load from localStorage if present
  if (data) {

    const savedHabits = JSON.parse(data);

    this.populateHabits(savedHabits);
    
  }

  // Otherwise load from DB
  const monthNumber = this.months.indexOf(this.selectedMonth) + 1;
  // this.habits = this.createEmptyHabits();
  this.helloWorldApi
      .getHabbitsBasedOnUsernameYearMonth(this.username,monthNumber)
      .subscribe({

        next: (res: any[]) => {

          console.log("Loaded from DB", res);

          this.populateHabits(res);
        },

        error: err => {
          console.error(err);
          this.habits = this.createEmptyHabits();
        }

      });

}

private populateHabits(savedHabits: any[]): void {

  this.habits = savedHabits.map(habit => ({

    name: habit.name,
    days: Array.from(
      { length: 31 },
      (_, index) => habit.completedDays.includes(index + 1)
    )

  }));

  while (this.habits.length < 10) {

    this.habits.push({

      name: '',

      days: Array(31).fill(false)

    });

  }
  this.habits;

}

  getDayScore(dayIndex: number): number {
    return this.habits.filter(h => h.days[dayIndex]).length;
  }

  getTotalScore(): number {
    return this.habits.reduce((total, habit) => {
      return total + habit.days.filter(day => day).length;
    }, 0);
  }
}