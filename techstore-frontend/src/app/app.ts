import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { CartService } from './services/cart.service';
import { NotifyService } from './services/notify.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private router = inject(Router);
  auth = inject(AuthService);
  cart = inject(CartService);
  notify = inject(NotifyService);

  ngOnInit() {
    if (this.auth.isAuthenticated()) {
      this.cart.loadCart().subscribe({ error: () => this.auth.logout() });
    }
  }

  logout() {
    this.auth.logout();
    this.cart.resetLocal();
    this.notify.show('Sesion cerrada. Vuelve pronto.', 'info');
    this.router.navigate(['/']);
  }
}
