import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HelloWorldApiService {

  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080';

  callHelloWorld(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/helloWorld`);
  }

  callSaveHabbitApi(data: any,username: String,monthNumber: number): Observable<any> {
    console.log('Calling Save API');

    return this.http.put(
      `http://localhost:8080/api/habits/${username}/2026/${monthNumber}`,
      data
    );
  }

    getHabbitsBasedOnUsernameYearMonth(username: String, monthNumber :number): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/api/habits/${username}/2026/${monthNumber}`);
  }

  //   getHabbitsBasedOnUsernameYearMonth(data: any,monthNumber: number): Observable<any> {
  //   console.log('Calling Save API');

  //   return this.http.get(
  //     `http://localhost:8080/api/habits/Krishna/2026/${monthNumber}`,
  //     data
  //   );
  // }
}