import { Router } from 'express';

import authRoutes from './authRoutes';
import leadRoutes from './leadRoutes';
import propertyRoutes from './propertyRoutes';
import dealRoutes from './dealRoutes';
import reportRoutes from './reportRoutes';
import notificationRoutes from './notificationRoutes';
import activityRoutes from './activityRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/leads', leadRoutes);
router.use('/properties', propertyRoutes);
router.use('/deals', dealRoutes);
router.use('/reports', reportRoutes);
router.use('/notifications', notificationRoutes);
router.use('/activities', activityRoutes);

router.get('/', (req, res) => {
  res.json({ message: 'API is working' });
});

export default router;
