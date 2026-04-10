import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core'
import { Prompt } from '../prompt.model'
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { Card } from 'primeng/card';
import { Router, RouterLink } from "@angular/router";
import { AuthService } from '../../auth/auth.service';
import { PromptService } from '../prompt.service';
import { from } from 'rxjs';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-prompt-card',
  imports: [Button, Tag, Card, RouterLink],
  templateUrl: './prompt-card.html',
  styleUrl: './prompt-card.scss',
})
export class PromptCard {
  router = inject(Router);
  authService = inject(AuthService);
  promptService = inject(PromptService);
  messageService = inject(MessageService);

  /** Input Signal is readonly by default
   * So if you need to update it's value, you may need to use LinkedSignal
  */
  prompt = input.required<Prompt>();

  isVoteInProgress = signal(false);
  score = linkedSignal(() => this.prompt().score);
  userVote = linkedSignal(() => this.authService.currentUser() ? this.prompt().userVote : null);

  canEdit = computed(() => {
    const currentUser = this.authService.currentUser();
    return currentUser && currentUser.username === this.prompt().author.username;
  });

  copyToClipboard() {
    from(navigator.clipboard.writeText(this.prompt().content)).subscribe(() => {  
        this.messageService.add({ severity: 'success', summary: 'Copied', detail: 'Prompt content copied to clipboard' });
    });
  }

  upvote() {
    if (!this.authService.currentUser()) {
      void this.router.navigate(['/auth']);
      return;
    }
    this.isVoteInProgress.set(true);
    this.promptService.upvotePrompt(this.prompt().id).subscribe((updatedPrompt) => {
      this.score.set(updatedPrompt.score);
      this.userVote.set(updatedPrompt.userVote);
      this.isVoteInProgress.set(false);
    });
  }

  downvote() {
    if (!this.authService.currentUser()) {
      void this.router.navigate(['/auth']);
      return;
    }
    this.isVoteInProgress.set(true);
    this.promptService.downvotePrompt(this.prompt().id).subscribe((updatedPrompt) => {
      this.score.set(updatedPrompt.score);
      this.userVote.set(updatedPrompt.userVote);
      this.isVoteInProgress.set(false);
    });
  }
}
