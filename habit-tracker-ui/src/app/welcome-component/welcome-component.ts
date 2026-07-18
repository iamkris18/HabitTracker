import { Component ,inject} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { signal } from '@angular/core';

import { HelloWorldApiService } from '../api/HelloWorldApiService';


@Component({
  selector: 'app-welcome-component',
  imports: [],
  templateUrl: './welcome-component.html',
  styleUrl: './welcome-component.css',
})
export class WelcomeComponent{
  username='';
  dummyText = signal('');

  constructor(private route: ActivatedRoute, private http: HttpClient){}
  ngOnInit(){
    this.username = this.route.snapshot.params['username'];
  }

  private helloWorldApi = inject(HelloWorldApiService);

  callHelloWorld() {
    this.helloWorldApi.callHelloWorld().subscribe({
      next: (response) => this.dummyText.set(response.name),
      error: (error) => console.error(error)
    });
  }

}
 