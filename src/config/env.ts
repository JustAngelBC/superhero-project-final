import type { SignOptions } from 'jsonwebtoken';

function required(name: string): string {
  const value = process.env[name];

  if (!value || value.trim().length === 0) {
    throw new Error(`Falta la variable de entorno obligatoria: ${name}`);
  }

  return value;
}

export const env = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '2h') as NonNullable<SignOptions['expiresIn']>,
};
