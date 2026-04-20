import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';

// GET /api/activities
export const getActivities = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { entityId, entityType } = req.query;
        
        const whereClause: any = {};
        if (entityId) whereClause.relatedEntityId = String(entityId);
        if (entityType) whereClause.relatedEntityType = String(entityType);

        const activities = await prisma.activity.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            include: {
               user: { select: { id: true, name: true, role: true } }
            }
        });

        res.json(activities);
    } catch (err) {
        next(err);
    }
};

// GET /api/activities/follow-ups
export const getFollowUps = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;
        const { filter } = req.query; // 'today', 'all_pending'

        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

        let whereClause: any = {
            userId,
            scheduledAt: { not: null }
        };

        if (filter === 'today') {
            whereClause.scheduledAt = { gte: startOfToday, lte: endOfToday };
        }

        const followUps = await prisma.activity.findMany({
            where: whereClause,
            orderBy: { scheduledAt: 'asc' },
            include: {
               user: { select: { id: true, name: true } }
            }
        });

        // Enrich with entity names
        const enrichedFollowUps = await Promise.all(followUps.map(async f => {
             let entityName = "Unknown";
             if (f.relatedEntityType === "LEAD" && f.relatedEntityId) {
                 const lead = await prisma.lead.findUnique({ where: { id: f.relatedEntityId } });
                 if (lead) entityName = lead.name;
             } else if (f.relatedEntityType === "DEAL" && f.relatedEntityId) {
                 const deal = await prisma.deal.findUnique({ where: { id: f.relatedEntityId } });
                 if (deal) entityName = deal.title;
             }
             return { ...f, entityName };
        }));

        res.json(enrichedFollowUps);

    } catch (err) {
        next(err);
    }
};

// POST /api/activities
export const createActivity = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { type, notes, scheduledAt, relatedEntityType, relatedEntityId } = req.body;
        const userId = req.user!.id;

        const activity = await prisma.activity.create({
            data: {
                type,
                notes,
                scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
                relatedEntityType,
                relatedEntityId,
                userId
            }
        });

        res.status(201).json(activity);
    } catch(err) {
        next(err);
    }
};
