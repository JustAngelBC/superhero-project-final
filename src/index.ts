import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { env } from './config/env';
import authRoutes from './routes/auth.routes';
import cartRoutes from './routes/cart.routes';
import heroRoutes from './routes/hero.routes';
import orderRoutes from './routes/order.routes';
import productRoutes from './routes/product.routes';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/images', express.static(path.join(process.cwd(), 'images_superheroes', 'images')));

app.get('/', (_req, res) => {
  res.json({
    message: 'Superhero Project API disponible',
    endpoints: ['/api/auth', '/api/heroes', '/api/cart', '/api/orders'],
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/heroes', heroRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

export const server = app.listen(env.port, () => {
  console.log(`TechStore API corriendo en http://localhost:${env.port}`);
});

export default app;
