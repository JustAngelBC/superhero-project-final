import type { Request, Response } from 'express';
import database from '../database';
import type { AuthRequest } from '../middlewares/auth.middleware';
import { optionalText, positiveInt, routeId, text } from '../utils/validation';

interface HeroRow {
  id: number;
  nombre: string;
  slug: string;
  universo: string;
  universo_slug: string;
  poder: string;
  fortaleza: string | null;
  resistencia: string | null;
  debilidad: string | null;
  descripcion: string;
  precio: string | number;
  stock: number;
  imagen_url: string;
  badge: string | null;
  destacado: boolean;
  created_at: Date;
}

interface FavoriteRow {
  user_id: number;
  superheroe_id: number;
}

function mapHero(hero: HeroRow) {
  return {
    ...hero,
    precio: Number(hero.precio),
  };
}

function heroQuery() {
  return database<HeroRow>('catsuperheroe').select('*');
}

export async function getUniverses(_req: Request, res: Response): Promise<void> {
  const universes = await database('catsuperheroe')
    .distinct('universo as name', 'universo_slug as slug')
    .orderBy('universo', 'asc');

  res.json(universes);
}

export async function getHeroes(req: Request, res: Response): Promise<void> {
  const search = optionalText(req.query.search);
  const universe = optionalText(req.query.universe);

  const query = heroQuery();

  if (search) {
    const normalizedSearch = `%${search.toLowerCase()}%`;
    query.where((builder) => {
      builder
        .whereRaw('LOWER(nombre) LIKE ?', [normalizedSearch])
        .orWhereRaw('LOWER(poder) LIKE ?', [normalizedSearch])
        .orWhereRaw('LOWER(descripcion) LIKE ?', [normalizedSearch]);
    });
  }

  if (universe) {
    query.where('universo_slug', universe);
  }

  const heroes = await query.orderBy('destacado', 'desc').orderBy('nombre', 'asc');
  res.json(heroes.map(mapHero));
}

export async function getHeroBySlug(req: Request, res: Response): Promise<void> {
  const slug = text(req.params.slug);

  if (!slug) {
    res.status(400).json({ error: 'Heroe invalido.' });
    return;
  }

  const hero = await heroQuery().where({ slug }).first();

  if (!hero) {
    res.status(404).json({ error: 'Heroe no encontrado.' });
    return;
  }

  res.json(mapHero(hero));
}

export async function getFavorites(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  const heroes = await database('catsuperheroe as h')
    .join('favorites as f', 'f.superheroe_id', 'h.id')
    .select('h.*')
    .where('f.user_id', req.user.id)
    .orderBy('h.nombre', 'asc');

  res.json((heroes as HeroRow[]).map(mapHero));
}

export async function addFavorite(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  const heroId = positiveInt(req.body.heroId);

  if (!heroId) {
    res.status(400).json({ error: 'Heroe invalido.' });
    return;
  }

  const hero = await database('catsuperheroe').select('id').where({ id: heroId }).first();

  if (!hero) {
    res.status(404).json({ error: 'Heroe no encontrado.' });
    return;
  }

  try {
    await database<FavoriteRow>('favorites').insert({ user_id: req.user.id, superheroe_id: heroId });
    res.status(201).json({ message: 'Heroe agregado a favoritos.' });
  } catch (error) {
    res.status(400).json({ error: 'El heroe ya esta en tus favoritos.' });
  }
}

export async function removeFavorite(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  const heroId = routeId(req.params.heroId);

  if (!heroId) {
    res.status(400).json({ error: 'Heroe invalido.' });
    return;
  }

  const rowsDeleted = await database<FavoriteRow>('favorites')
    .where({ user_id: req.user.id, superheroe_id: heroId })
    .del();

  if (rowsDeleted === 0) {
    res.status(404).json({ error: 'El heroe no estaba en tus favoritos.' });
    return;
  }

  res.json({ message: 'Heroe eliminado de favoritos.' });
}
