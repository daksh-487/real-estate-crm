import { Router } from 'express';
import { getDashboardStats, getReportsData } from '../controllers/reportController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.use(protect);

router.get('/dashboard', authorize('ADMIN', 'MANAGER'), getDashboardStats);
router.get('/data', authorize('ADMIN', 'MANAGER'), getReportsData);

export default router;
