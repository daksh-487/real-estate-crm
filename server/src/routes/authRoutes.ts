import { Router } from 'express';
import { login, logout, refresh, getMe, getUsers, register, updateUser, deleteUser } from '../controllers/authController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.get('/me', protect, getMe);
router.get('/users', protect, getUsers);
router.post('/register', protect, authorize('ADMIN'), register);
router.put('/users/:id', protect, authorize('ADMIN'), updateUser);
router.delete('/users/:id', protect, authorize('ADMIN'), deleteUser);

export default router;
