import { Component } from '@angular/core';
import { MsalService } from '@azure/msal-angular';

@Component({
  selector: 'app-login',
  imports: [],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  constructor(private authService: MsalService) {}

  login(): void {
    this.authService.loginRedirect({
      scopes: ['user.read'],
      redirectStartPage: 'https://54.175.130.137.nip.io/dashboard'
    });
  }
}