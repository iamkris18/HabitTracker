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
}