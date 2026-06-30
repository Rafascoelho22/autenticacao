import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { loginGuard } from './core/login.guard';
import { pendingChangesGuard } from './core/pending-changes.guard';
import { CategoryDeleteComponent } from './features/categories/category-delete.component';
import { CategoryFormComponent } from './features/categories/category-form.component';
import { CategoryListComponent } from './features/categories/category-list.component';
import { LoginComponent } from './features/login/login.component';
import { ProductDeleteComponent } from './features/products/product-delete.component';
import { ProductFormComponent } from './features/products/product-form.component';
import { ProductListComponent } from './features/products/product-list.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [loginGuard]
  },
  {
    path: 'products',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: ProductListComponent
      },
      {
        path: 'new',
        component: ProductFormComponent,
        canDeactivate: [pendingChangesGuard]
      },
      {
        path: ':id/edit',
        component: ProductFormComponent,
        canDeactivate: [pendingChangesGuard]
      },
      {
        path: ':id/delete',
        component: ProductDeleteComponent
      }
    ]
  },
  {
    path: 'categories',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: CategoryListComponent
      },
      {
        path: 'new',
        component: CategoryFormComponent,
        canDeactivate: [pendingChangesGuard]
      },
      {
        path: ':id/edit',
        component: CategoryFormComponent,
        canDeactivate: [pendingChangesGuard]
      },
      {
        path: ':id/delete',
        component: CategoryDeleteComponent
      }
    ]
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'products'
  },
  {
    path: '**',
    redirectTo: 'products'
  }
];
