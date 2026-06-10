import type { Request, Response } from 'express';
import database from '../database';
import { optionalText, text } from '../utils/validation';

interface ProductRow {
  id: number;
  category_id: number;
  category_name: string;
  category_slug: string;
  name: string;
  slug: string;
  description: string;
  price: string | number;
  stock: number;
  image_url: string;
  badge: string | null;
  specs: Record<string, string> | string;
  is_featured: boolean;
  created_at: Date;
}

function mapProduct(product: ProductRow) {
  return {
    ...product,
    price: Number(product.price),
    specs: typeof product.specs === 'string' ? JSON.parse(product.specs) : product.specs,
  };
}

export async function getCategories(_req: Request, res: Response): Promise<void> {
  const categories = await database('categories').select('id', 'name', 'slug', 'accent_color').orderBy('name', 'asc');
  res.json(categories);
}

export async function getProducts(req: Request, res: Response): Promise<void> {
  const search = optionalText(req.query.search);
  const category = optionalText(req.query.category);

  const query = database('products as p')
    .join('categories as c', 'c.id', 'p.category_id')
    .select(
      'p.*',
      'c.name as category_name',
      'c.slug as category_slug'
    );

  if (search) {
    const normalizedSearch = `%${search.toLowerCase()}%`;
    query.where((builder) => {
      builder
        .whereRaw('LOWER(p.name) LIKE ?', [normalizedSearch])
        .orWhereRaw('LOWER(p.description) LIKE ?', [normalizedSearch]);
    });
  }

  if (category) {
    query.where('c.slug', category);
  }

  const products = await query.orderBy('p.is_featured', 'desc').orderBy('p.name', 'asc');
  res.json(products.map((product) => mapProduct(product as ProductRow)));
}

export async function getProductBySlug(req: Request, res: Response): Promise<void> {
  const slug = text(req.params.slug);

  if (!slug) {
    res.status(400).json({ error: 'Slug de producto invalido.' });
    return;
  }

  const product = await database('products as p')
    .join('categories as c', 'c.id', 'p.category_id')
    .select('p.*', 'c.name as category_name', 'c.slug as category_slug')
    .where('p.slug', slug)
    .first();

  if (!product) {
    res.status(404).json({ error: 'Producto no encontrado.' });
    return;
  }

  res.json(mapProduct(product as ProductRow));
}
