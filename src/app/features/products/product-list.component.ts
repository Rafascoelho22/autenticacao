import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Category, Product } from '../../core/models';

interface ProductFilters {
  term: string;
  categoryId: string;
  minPrice: number | null;
  maxPrice: number | null;
}

@Component({
  selector: 'app-product-list',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-list.component.html'
})
export class ProductListComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly products = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly filters = signal<ProductFilters>({
    term: '',
    categoryId: '',
    minPrice: null,
    maxPrice: null
  });

  readonly filteredProducts = computed(() => {
    const filter = this.filters();
    const term = filter.term.trim().toLowerCase();

    return this.products().filter((product) => {
      const matchesTerm =
        !term ||
        product.title.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term);
      const matchesCategory = !filter.categoryId || String(product.category.id) === filter.categoryId;
      const matchesMinPrice = filter.minPrice === null || product.price >= filter.minPrice;
      const matchesMaxPrice = filter.maxPrice === null || product.price <= filter.maxPrice;

      return matchesTerm && matchesCategory && matchesMinPrice && matchesMaxPrice;
    });
  });

  readonly fallbackImage =
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80';

  ngOnInit(): void {
    this.api.getProducts().subscribe({
      next: (products) => {
        this.products.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Não foi possível carregar os produtos.');
        this.loading.set(false);
      }
    });

    this.api.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      error: () => this.categories.set([])
    });
  }

  updateTextFilter(key: 'term' | 'categoryId', value: string): void {
    this.filters.update((filters) => ({ ...filters, [key]: value }));
  }

  updateNumberFilter(key: 'minPrice' | 'maxPrice', value: string): void {
    const parsed = Number(value);
    this.filters.update((filters) => ({
      ...filters,
      [key]: value === '' || Number.isNaN(parsed) ? null : parsed
    }));
  }

  clearFilters(): void {
    this.filters.set({
      term: '',
      categoryId: '',
      minPrice: null,
      maxPrice: null
    });
  }

  useFallback(event: Event): void {
    (event.target as HTMLImageElement).src = this.fallbackImage;
  }
}
