import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order } from '../../models/order';
import { NotifyService } from '../../services/notify.service';
import { OrdersService } from '../../services/orders.service';

@Component({
  selector: 'app-orders',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './orders.html',
  styleUrl: './orders.scss'
})
export class OrdersPage {
  private ordersService = inject(OrdersService);
  private notify = inject(NotifyService);

  orders = signal<Order[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.ordersService.getOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify.show('No se pudieron cargar tus pedidos.', 'error');
      }
    });
  }
}
