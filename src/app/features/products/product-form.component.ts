import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CanLeaveForm, Category } from '../../core/models';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.component.html'
})
export class ProductFormComponent implements CanLeaveForm, OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private saved = false;

  readonly categories = signal<Category[]>([]);
  readonly loading = signal(false);
  readonly notice = signal('');
  readonly error = signal('');
  readonly productId = this.route.snapshot.paramMap.get('id');
  readonly isEditing = Boolean(this.productId);

  readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    price: [1, [Validators.required, Validators.min(1)]],
    categoryId: ['', Validators.required],
    image: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
    description: ['', [Validators.required, Validators.minLength(10)]]
  });

  ngOnInit(): void {
    this.api.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      error: () => this.categories.set([])
    });

    if (this.productId) {
      this.loading.set(true);
      this.api.getProduct(this.productId).subscribe({
        next: (product) => {
          this.form.patchValue({
            title: product.title,
            price: product.price,
            categoryId: String(product.category.id),
            image: product.images[0] ?? '',
            description: product.description
          });
          this.form.markAsPristine();
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Produto não encontrado.');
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
