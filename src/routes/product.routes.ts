import { Router } from 'express';
import { getCategories, getProductBySlug, getProducts } from '../controllers/product.controller';

const router = Router();

router.get('/categories', getCategories);
router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

export default router;
