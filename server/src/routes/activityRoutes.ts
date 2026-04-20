import { Router } from 'express';
import { getActivities, getFollowUps, createActivity } from '../controllers/activityController';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect);

router.get('/', getActivities);
router.get('/follow-ups', getFollowUps);
router.post('/', createActivity);

export default router;
