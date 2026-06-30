import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Category } from '../../core/models';

@Component({
  selector: 'app-category-delete',
  imports: [RouterLink],
  templateUrl: './category-delete.component.html'
})
export class CategoryDeleteComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);

  readonly category = signal<Category | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly deleted = signal(false);
  readonly fallbackImage =
    'https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=900&q=80';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';

    this.api.getCategory(id).subscribe({
      next: (category) => {
        this.category.set(category);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Categoria não encontrada.');
        this.loading.set(false);
      }
    });
  }

  simulateDelete(): void {
    this.deleted.set(true);
  }

  useFallback(event: Event): void {
    (event.target as HTMLImageElement).src = this.fallbackImage;
  }
}
