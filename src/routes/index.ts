import { Router } from 'express';
import authRoutes from './auth.routes';
import categoryRoutes from './category.routes';
import productRoutes from './product.routes';
import warehouseRoutes from './warehouse.routes';
import transactionRoutes from './transaction.routes';
import activityRoutes from './activity.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/warehouses', warehouseRoutes);
router.use('/transactions', transactionRoutes);
router.use('/activity-logs', activityRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
