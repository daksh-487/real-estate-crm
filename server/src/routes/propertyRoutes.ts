import { Router } from 'express';
import { getProperties, createProperty, updateProperty, deleteProperty, getPropertyStats } from '../controllers/propertyController';
import { protect } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/stats', protect, getPropertyStats);
router.route('/')
  .get(protect, getProperties)
  .post(protect, upload.array('images', 10), createProperty);
router.route('/:id')
  .put(protect, updateProperty)
  .delete(protect, deleteProperty);

export default router;
