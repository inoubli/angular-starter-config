import { Component, inject, signal } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { AuthService } from '../auth.service';
import { Card } from "primeng/card";
import { InputText } from 'primeng/inputtext';
import { Button } from 'primeng/button';
import { Password } from 'primeng/password';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ProgressSpinner } from 'primeng/progressspinner';

@Component({
  selector: 'app-auth-form',
  imports: [ReactiveFormsModule, Card, InputText, Password, Button, ProgressSpinner],
  templateUrl: './auth-form.html',
  styleUrl: './auth-form.scss',
})
export class AuthForm {
  router = inject(Router);
  authService = inject(AuthService);
  messageService = inject(MessageService);

  mode = signal<'login' | 'register'>('login');
  isSubmitting = signal(false);

  form = new FormGroup({
    username: new FormControl('', { 
      nonNullable: true,
      validators: [Validators.required]
    }),
    password: new FormControl('', { 
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(4)]
    }),
 })

 toggleMode() {
   this.mode.update((value) => value === 'login' ? 'register' : 'login');
 }    

 submit() {
  this.form.markAllAsTouched();
  if (this.form.invalid) return;

  const { username, password } = this.form.getRawValue();
  console.log('form:', this.form.getRawValue());
   if(this.mode() === 'login') {
     this.login({ username, password });
   } else {
     this.register({ username, password });
   }
 }

 login({ username, password }: { username: string; password: string }) {

   this.isSubmitting.set(true);
   this.authService.login({ username, password }).subscribe({
     next: () => {
       void this.router.navigate(['/']);
     },
     error: () => {
       this.messageService.add({ severity: 'error', summary: 'Login Failed', detail: 'Invalid username or password' });
     },
     complete: () => {
       this.isSubmitting.set(false);
     }
   })
 }

 register({ username, password }: { username: string; password: string }) {

   this.isSubmitting.set(true);
   this.authService.register({ username, password }).subscribe(() => {
     this.messageService.add({ severity: 'success', summary: 'Registration Successful', detail: 'Your account has been created' });
     void this.router.navigate(['/']);
     this.isSubmitting.set(false);
   });
 }

}
