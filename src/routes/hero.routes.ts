import { Router } from 'express';
import { addFavorite, getFavorites, getHeroBySlug, getHeroes, getUniverses, removeFavorite } from '../controllers/hero.controller';
import { verifyToken } from '../middlewares/auth.middleware';

const router = Router();

router.get('/universes', getUniverses);
router.get('/favorites', verifyToken, getFavorites);
router.post('/favorites', verifyToken, addFavorite);
router.delete('/favorites/:heroId', verifyToken, removeFavorite);
router.get('/', getHeroes);
router.get('/:slug', getHeroBySlug);

export default router;
