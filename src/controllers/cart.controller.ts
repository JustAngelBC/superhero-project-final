import type { Response } from 'express';
import database from '../database';
import type { AuthRequest } from '../middlewares/auth.middleware';
import { nonNegativeInt, positiveInt, roundMoney, routeId } from '../utils/validation';

interface CartRow {
  id: number;
  superheroe_id: number;
  quantity: number;
  nombre: string;
  slug: string;
  precio: string | number;
  stock: number;
  imagen_url: string;
  badge: string | null;
  poder: string;
}

function totals(items: Array<{ quantity: number; unit_price: number }>) {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0));
  const shipping = subtotal === 0 || subtotal >= 3000 ? 0 : 149;
  const tax = roundMoney(subtotal * 0.16);
  const total = roundMoney(subtotal + shipping + tax);

  return { subtotal, shipping, tax, total };
}

export async function buildCart(userId: number) {
  const rows = await database('hero_cart_items as c')
    .join('catsuperheroe as h', 'h.id', 'c.superheroe_id')
    .select('c.id', 'c.superheroe_id', 'c.quantity', 'h.nombre', 'h.slug', 'h.precio', 'h.stock', 'h.imagen_url', 'h.badge', 'h.poder')
    .where('c.user_id', userId)
    .orderBy('h.nombre', 'asc');

  const items = (rows as CartRow[]).map((row) => {
    const unitPrice = Number(row.precio);

    return {
      id: row.id,
      hero_id: row.superheroe_id,
      quantity: row.quantity,
      unit_price: unitPrice,
      total: roundMoney(unitPrice * row.quantity),
      hero: {
        id: row.superheroe_id,
        nombre: row.nombre,
        slug: row.slug,
        precio: unitPrice,
        stock: row.stock,
        imagen_url: row.imagen_url,
        badge: row.badge,
        poder: row.poder,
      },
    };
  });

  return { items, summary: totals(items) };
}

export async function getCart(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  res.json(await buildCart(req.user.id));
}

export async function addCartItem(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  const heroId = positiveInt(req.body.heroId);
  const quantity = positiveInt(req.body.quantity) || 1;

  if (!heroId) {
    res.status(400).json({ error: 'Heroe invalido.' });
    return;
  }

  const hero = await database('catsuperheroe').select('id', 'stock').where({ id: heroId }).first();

  if (!hero) {
    res.status(404).json({ error: 'Heroe no encontrado.' });
    return;
  }

  const existing = await database('hero_cart_items').select('quantity').where({ user_id: req.user.id, superheroe_id: heroId }).first();
  const nextQuantity = Number(existing?.quantity || 0) + quantity;

  if (nextQuantity > Number(hero.stock)) {
    res.status(400).json({ error: 'No hay suficiente stock disponible.' });
    return;
  }

  if (existing) {
    await database('hero_cart_items')
      .where({ user_id: req.user.id, superheroe_id: heroId })
      .update({ quantity: nextQuantity, updated_at: database.fn.now() });
  } else {
    await database('hero_cart_items').insert({ user_id: req.user.id, superheroe_id: heroId, quantity });
  }

  res.status(201).json(await buildCart(req.user.id));
}

export async function updateCartItem(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  const heroId = routeId(req.params.heroId);
  const quantity = nonNegativeInt(req.body.quantity);

  if (!heroId || quantity === null) {
    res.status(400).json({ error: 'Heroe o cantidad invalida.' });
    return;
  }

  if (quantity === 0) {
    await database('hero_cart_items').where({ user_id: req.user.id, superheroe_id: heroId }).del();
    res.json(await buildCart(req.user.id));
    return;
  }

  const hero = await database('catsuperheroe').select('stock').where({ id: heroId }).first();

  if (!hero) {
    res.status(404).json({ error: 'Heroe no encontrado.' });
    return;
  }

  if (quantity > Number(hero.stock)) {
    res.status(400).json({ error: 'No hay suficiente stock disponible.' });
    return;
  }

  const rowsUpdated = await database('hero_cart_items')
    .where({ user_id: req.user.id, superheroe_id: heroId })
    .update({ quantity, updated_at: database.fn.now() });

  if (rowsUpdated === 0) {
    res.status(404).json({ error: 'El heroe no esta en tu carrito.' });
    return;
  }

  res.json(await buildCart(req.user.id));
}

export async function removeCartItem(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  const heroId = routeId(req.params.heroId);

  if (!heroId) {
    res.status(400).json({ error: 'Heroe invalido.' });
    return;
  }

  await database('hero_cart_items').where({ user_id: req.user.id, superheroe_id: heroId }).del();
  res.json(await buildCart(req.user.id));
}

export async function clearCart(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  await database('hero_cart_items').where({ user_id: req.user.id }).del();
  res.json(await buildCart(req.user.id));
}
