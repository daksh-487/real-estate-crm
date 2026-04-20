import { Router } from 'express';
import { getLeads, createLead, updateLead, deleteLead, assignLead, getLeadStats } from '../controllers/leadController';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/stats', protect, getLeadStats);
router.route('/')
  .get(protect, getLeads)
  .post(protect, createLead);
router.route('/:id')
  .put(protect, updateLead)
  .delete(protect, deleteLead);
router.put('/:id/assign', protect, assignLead);

export default router;
