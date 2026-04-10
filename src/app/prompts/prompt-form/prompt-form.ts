import { Component, effect, inject, input, signal } from '@angular/core'
import { Card } from 'primeng/card'
import { Select } from 'primeng/select'
import { CategoryService } from '../category.service'
import { toSignal } from '@angular/core/rxjs-interop'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { Button } from 'primeng/button'
import { PromptService } from '../prompt.service'
import { Prompt } from '../prompt.model'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { InputText } from 'primeng/inputtext'
import { Textarea } from 'primeng/textarea'
import { MessageService } from 'primeng/api'
import { ProgressSpinner } from 'primeng/progressspinner'

@Component({
  selector: 'app-prompt-form',
  imports: [Card, Select, InputText, Textarea, ReactiveFormsModule, Button, RouterLink, ProgressSpinner],
  templateUrl: './prompt-form.html',
  styleUrl: './prompt-form.scss',
})
export class PromptForm {
  router = inject(Router)
  activatedRoute = inject(ActivatedRoute)
  categoryService = inject(CategoryService)
  promptService = inject(PromptService)
  messageService = inject(MessageService)

  // Only for EDIT, get the prompt ID from the route parameters
  // Option 1:
  // using input() + withComponentInputBinding() inside app.Config.ts
  promptId = input<number>()

  // Option 2:
  // using toSignal() + activatedRoute
  // promptId = toSignal(this.activatedRoute.paramMap.pipe(map(pm => Number(pm.get('promptId')))))

  isLoading = signal(false);
  isSubmitting = signal(false);
  isDeleting = signal(false);
  categories = toSignal(this.categoryService.getCategories())

  form = new FormGroup({
    title: new FormControl('', {
      validators: [Validators.required, Validators.maxLength(30)],
      nonNullable: true,
    }),
    content: new FormControl('', { validators: [Validators.required], nonNullable: true }),
    categoryId: new FormControl(-1, {
      validators: [Validators.required, Validators.minLength(0)],
      nonNullable: true,
    }),
  })

  constructor() {
    effect(() => {
      console.log('effect => ', this.promptId())
      const promptId = this.promptId()
      if (promptId) {
        this.isLoading.set(true);
        this.promptService.getPrompt(promptId).subscribe((prompt) => {
          this.form.patchValue({
            title: prompt.title,
            content: prompt.content,
            categoryId: prompt.category.id,
          })
          this.isLoading.set(false);
        })
      }
    })
  }

  onSubmit() {
    this.form.markAllAsTouched()
    if (this.form.invalid) return
    console.log('form.value', this.form.value)

    const formData = this.form.value as Partial<Prompt>
    const promptId = this.promptId()
    this.isSubmitting.set(true);
    if (promptId) {
      // EDIT
      this.promptService.updatePrompt(promptId, formData).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Prompt updated successfully' });
        void this.router.navigate(['/'])
        this.isSubmitting.set(false);
      })
    } else {
      // CREATE
      this.promptService.createPrompt(formData).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Created', detail: 'Prompt created successfully' });
        void this.router.navigate(['/'])
        this.isSubmitting.set(false);
      })
    }
  }

  deletePrompt() {
      this.isDeleting.set(true);
      this.promptService.deletePrompt(this.promptId()!).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Prompt deleted successfully' });
        void this.router.navigate(['/'])
        this.isDeleting.set(false);
      })
  }
}
