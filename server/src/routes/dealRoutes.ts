import { Router } from 'express';
import {
  getDeals, createDeal, updateDeal, moveDealStage, deleteDeal,
  getDealStats, uploadDealDocuments, removeDealDocument,
  getDealActivities, createDealActivity,
} from '../controllers/dealController';
import { protect } from '../middleware/auth';
import { documentUpload } from '../middleware/documentUpload';

const router = Router();

router.get('/stats', protect, getDealStats);
router.route('/').get(protect, getDeals).post(protect, createDeal);
router.route('/:id').put(protect, updateDeal).delete(protect, deleteDeal);
router.put('/:id/stage', protect, moveDealStage);
router.post('/:id/documents', protect, documentUpload.array('documents', 10), uploadDealDocuments);
router.delete('/:id/documents', protect, removeDealDocument);
router.get('/:id/activities', protect, getDealActivities);
router.post('/:id/activities', protect, createDealActivity);

export default router;
