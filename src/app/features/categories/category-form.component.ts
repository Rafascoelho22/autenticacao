import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CanLeaveForm } from '../../core/models';

@Component({
  selector: 'app-category-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './category-form.component.html'
})
export class CategoryFormComponent implements CanLeaveForm, OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private saved = false;

  readonly loading = signal(false);
  readonly notice = signal('');
  readonly error = signal('');
  readonly categoryId = this.route.snapshot.paramMap.get('id');
  readonly isEditing = Boolean(this.categoryId);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    image: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]]
  });

  ngOnInit(): void {
    if (this.categoryId) {
      this.loading.set(true);
      this.api.getCategory(this.categoryId).subscribe({
        next: (category) => {
          this.form.patchValue({
            name: category.name,
            image: category.image
          });
          this.form.markAsPristine();
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Categoria não encontrada.');
          this.loading.set(false);
        }
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saved = true;
    this.form.markAsPristine();
    this.notice.set(
      this.isEditing
        ? 'Alterações simuladas com sucesso. Nenhum dado foi enviado para a API.'
        : 'Cadastro simulado com sucesso. Nenhum dado foi enviado para a API.'
    );
  }

  canDeactivate(): boolean {
    if (!this.form.dirty || this.saved) {
      return true;
    }

    return window.confirm('Existem alterações não salvas. Deseja sair mesmo assim?');
  }
}
