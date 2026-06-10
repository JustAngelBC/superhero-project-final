import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import database from '../database';
import type { AuthRequest } from '../middlewares/auth.middleware';
import { email, text } from '../utils/validation';

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  created_at: Date;
}

function publicUser(user: Pick<UserRow, 'id' | 'name' | 'email' | 'created_at'>) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    created_at: user.created_at,
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  const name = text(req.body.name);
  const userEmail = email(req.body.email);
  const password = text(req.body.password);

  if (!name || !userEmail || !password) {
    res.status(400).json({ error: 'Nombre, email y contraseña son obligatorios.' });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres.' });
    return;
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const [createdUser] = await database<UserRow>('users')
      .insert({ name, email: userEmail, password_hash: passwordHash })
      .returning(['id', 'name', 'email', 'created_at']);

    if (!createdUser) {
      res.status(500).json({ error: 'No se pudo crear el usuario.' });
      return;
    }

    res.status(201).json({ message: 'Cuenta creada correctamente.', user: publicUser(createdUser) });
  } catch (error) {
    res.status(400).json({ error: 'El email ya existe o los datos no son validos.' });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  const userEmail = email(req.body.email);
  const password = text(req.body.password);

  if (!userEmail || !password) {
    res.status(400).json({ error: 'Email y contraseña son obligatorios.' });
    return;
  }

  try {
    const user = await database<UserRow>('users').where({ email: userEmail }).first();

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      res.status(401).json({ error: 'Credenciales invalidas.' });
      return;
    }

    const token = jwt.sign({ id: user.id, email: user.email }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

    res.json({ token, user: publicUser(user) });
  } catch (error) {
    res.status(500).json({ error: 'No se pudo iniciar sesion.' });
  }
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Sesion no valida.' });
    return;
  }

  const user = await database<UserRow>('users').select('id', 'name', 'email', 'created_at').where({ id: req.user.id }).first();

  if (!user) {
    res.status(404).json({ error: 'Usuario no encontrado.' });
    return;
  }

  res.json({ user: publicUser(user) });
}
