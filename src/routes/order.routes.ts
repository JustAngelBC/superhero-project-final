import { Router } from 'express';
import { checkout, getOrders } from '../controllers/order.controller';
import { verifyToken } from '../middlewares/auth.middleware';

const router = Router();

router.use(verifyToken);
router.get('/', getOrders);
router.post('/checkout', checkout);

export default router;
