import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core'
import { environment } from '../../environments/environment';
import { delay, Observable } from 'rxjs';
import { Prompt } from './prompt.model';

type CreatePromptPayload = Omit<Prompt, 'id'>;

@Injectable({
  providedIn: 'root',
})
export class PromptService {

  httpClient = inject(HttpClient);

  baseUrl = `${environment.apiUrl}/prompts`;

  getPrompts(): Observable<Prompt[]> {
    return this.httpClient.get<Prompt[]>(this.baseUrl).pipe(delay(3000));
  }

  getPrompt(promptId: number): Observable<Prompt> {
    return this.httpClient.get<Prompt>(`${this.baseUrl}/${promptId}`).pipe(delay(3000));
  }

  createPrompt(prompt: Partial<Prompt>): Observable<Prompt> {
    return this.httpClient.post<Prompt>(this.baseUrl, prompt).pipe(delay(3000));
  }

  updatePrompt(promptId: number, prompt: Partial<Prompt>): Observable<Prompt> {
    return this.httpClient.put<Prompt>(`${this.baseUrl}/${promptId}`, prompt).pipe(delay(3000));
  }

  deletePrompt(promptId: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.baseUrl}/${promptId}`).pipe(delay(3000));
  }

  upvotePrompt(promptId: number): Observable<Prompt> {
    return this.httpClient.post<Prompt>(`${this.baseUrl}/${promptId}/upvote`, {}).pipe(delay(3000));
  }

  downvotePrompt(promptId: number): Observable<Prompt> {
    return this.httpClient.post<Prompt>(`${this.baseUrl}/${promptId}/downvote`, {}).pipe(delay(3000));
  }

}
