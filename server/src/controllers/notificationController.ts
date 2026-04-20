import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';

// GET /api/notifications
export const getNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;
        
        const notifications = await prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 20
        });

        const unreadCount = await prisma.notification.count({
            where: { userId, isRead: false }
        });

        res.json({ notifications, unreadCount });
    } catch (err) {
        next(err);
    }
};

// PUT /api/notifications/:id/read
export const markAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const userId = req.user!.id;

        await prisma.notification.updateMany({
            where: { id: String(id), userId },
            data: { isRead: true }
        });

        res.json({ message: "Notification marked as read" });
    } catch (err) {
        next(err);
    }
};

// PUT /api/notifications/read-all
export const markAllAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
     try {
        const userId = req.user!.id;

        await prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true }
        });

        res.json({ message: "All notifications marked as read" });
    } catch (err) {
        next(err);
    }
};
