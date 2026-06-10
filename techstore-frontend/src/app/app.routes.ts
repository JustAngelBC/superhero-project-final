import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { CartPage } from './pages/cart/cart';
import { CatalogPage } from './pages/catalog/catalog';
import { CheckoutPage } from './pages/checkout/checkout';
import { FavoritesPage } from './pages/favorites/favorites';
import { LoginPage } from './pages/login/login';
import { OrdersPage } from './pages/orders/orders';
import { HeroDetailPage } from './pages/product-detail/product-detail';
import { RegisterPage } from './pages/register/register';

export const routes: Routes = [
  { path: '', component: CatalogPage, title: 'Superhero Project' },
  { path: 'heroe/:slug', component: HeroDetailPage, title: 'Detalle de heroe' },
  { path: 'favoritos', component: FavoritesPage, title: 'Mis favoritos', canActivate: [authGuard] },
  { path: 'carrito', component: CartPage, title: 'Carrito', canActivate: [authGuard] },
  { path: 'checkout', component: CheckoutPage, title: 'Checkout', canActivate: [authGuard] },
  { path: 'pedidos', component: OrdersPage, title: 'Mis pedidos', canActivate: [authGuard] },
  { path: 'login', component: LoginPage, title: 'Iniciar sesion' },
  { path: 'registro', component: RegisterPage, title: 'Crear cuenta' },
  { path: '**', redirectTo: '' }
];
