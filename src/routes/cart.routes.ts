import { Router } from 'express';
import { addCartItem, clearCart, getCart, removeCartItem, updateCartItem } from '../controllers/cart.controller';
import { verifyToken } from '../middlewares/auth.middleware';

const router = Router();

router.use(verifyToken);
router.get('/', getCart);
router.post('/items', addCartItem);
router.patch('/items/:heroId', updateCartItem);
router.delete('/items/:heroId', removeCartItem);
router.delete('/', clearCart);

export default router;
