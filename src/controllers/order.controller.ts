import type { Response } from 'express';
import database from '../database';
import type { AuthRequest } from '../middlewares/auth.middleware';
import { email, roundMoney, text } from '../utils/validation';

interface CheckoutRow {
  superheroe_id: number;
  quantity: number;
  nombre: string;
  precio: string | number;
  stock: number;
}

interface OrderRow {
  id: number;
  user_id: number;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  payment_method: string;
  subtotal: string | number;
  shipping: string | number;
  tax: string | number;
  total: string | number;
  status: string;
  created_at: Date;
}

interface OrderItemRow {
  id: number;
  order_id: number;
  superheroe_id: number | null;
  hero_name: string;
  unit_price: string | number;
  quantity: number;
  total: string | number;
}

const paymentMethods = new Set(['card', 'transfer', 'cash_on_delivery']);

function mapOrder(order: OrderRow, items: OrderItemRow[] = []) {
  return {
    ...order,
    subtotal: Number(order.subtotal),
    shipping: Number(order.shipping),
    tax: Number(order.tax),
    total: Number(order.total),
    items: items.map((item) => ({
      ...item,
      unit_price: Number(item.unit_price),
      total: Number(item.total),
    })),
  };
}

export async function checkout(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  const userId = req.user.id;

  const customerName = text(req.body.customerName);
  const customerEmail = email(req.body.email);
  const phone = text(req.body.phone);
  const address = text(req.body.address);
  const city = text(req.body.city);
  const postalCode = text(req.body.postalCode);
  const paymentMethod = text(req.body.paymentMethod);

  if (!customerName || !customerEmail || !phone || !address || !city || !postalCode || !paymentMethod) {
    res.status(400).json({ error: 'Completa todos los datos de envio y pago.' });
    return;
  }

  if (!paymentMethods.has(paymentMethod)) {
    res.status(400).json({ error: 'Metodo de pago invalido.' });
    return;
  }

  try {
    const order = await database.transaction(async (trx) => {
      const cartRows = await trx('hero_cart_items as c')
        .join('catsuperheroe as h', 'h.id', 'c.superheroe_id')
        .select('c.superheroe_id', 'c.quantity', 'h.nombre', 'h.precio', 'h.stock')
        .where('c.user_id', userId)
        .forUpdate();

      const cart = cartRows as CheckoutRow[];

      if (cart.length === 0) {
        throw new Error('CartEmpty');
      }

      for (const item of cart) {
        if (item.quantity > item.stock) {
          throw new Error(`Stock:${item.nombre}`);
        }
      }

      const subtotal = roundMoney(cart.reduce((sum, item) => sum + item.quantity * Number(item.precio), 0));
      const shipping = subtotal >= 3000 ? 0 : 149;
      const tax = roundMoney(subtotal * 0.16);
      const total = roundMoney(subtotal + shipping + tax);

      const [createdOrder] = await trx<OrderRow>('hero_orders')
        .insert({
          user_id: userId,
          customer_name: customerName,
          email: customerEmail,
          phone,
          address,
          city,
          postal_code: postalCode,
          payment_method: paymentMethod,
          subtotal,
          shipping,
          tax,
          total,
          status: 'confirmed',
        })
        .returning('*');

      if (!createdOrder) {
        throw new Error('OrderCreateFailed');
      }

      const orderItems = cart.map((item) => ({
        order_id: createdOrder.id,
        superheroe_id: item.superheroe_id,
        hero_name: item.nombre,
        unit_price: Number(item.precio),
        quantity: item.quantity,
        total: roundMoney(Number(item.precio) * item.quantity),
      }));

      const createdItems = await trx<OrderItemRow>('hero_order_items').insert(orderItems).returning('*');

      for (const item of cart) {
        const rowsUpdated = await trx('catsuperheroe')
          .where('id', item.superheroe_id)
          .where('stock', '>=', item.quantity)
          .decrement('stock', item.quantity);

        if (rowsUpdated === 0) {
          throw new Error(`Stock:${item.nombre}`);
        }
      }

      await trx('hero_cart_items').where({ user_id: userId }).del();

      return mapOrder(createdOrder, createdItems);
    });

    res.status(201).json({ message: 'Compra confirmada. Pago simulado aprobado.', order });
  } catch (error) {
    if (error instanceof Error && error.message === 'CartEmpty') {
      res.status(400).json({ error: 'Tu carrito esta vacio.' });
      return;
    }

    if (error instanceof Error && error.message.startsWith('Stock:')) {
      res.status(400).json({ error: `Stock insuficiente para ${error.message.replace('Stock:', '')}.` });
      return;
    }

    res.status(500).json({ error: 'No se pudo completar el checkout.' });
  }
}

export async function getOrders(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  const orders = (await database<OrderRow>('hero_orders').where({ user_id: req.user.id }).orderBy('created_at', 'desc')) as OrderRow[];
  const orderIds = orders.map((order) => order.id);

  if (orderIds.length === 0) {
    res.json([]);
    return;
  }

  const items = (await database<OrderItemRow>('hero_order_items').whereIn('order_id', orderIds).orderBy('id', 'asc')) as OrderItemRow[];
  const itemsByOrder = new Map<number, OrderItemRow[]>();

  for (const item of items) {
    const current = itemsByOrder.get(item.order_id) || [];
    current.push(item);
    itemsByOrder.set(item.order_id, current);
  }

  res.json(orders.map((order) => mapOrder(order, itemsByOrder.get(order.id) || [])));
}
