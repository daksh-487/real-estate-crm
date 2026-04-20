import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';

// GET /api/deals
export const getDeals = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { stage, agent, search } = req.query;
    const where: any = {};

    if (stage) where.stage = stage as string;
    if (agent) where.agentId = agent as string;
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const deals = await prisma.deal.findMany({
      where,
      include: {
        property: { select: { id: true, title: true, city: true, images: true } },
        client: { select: { id: true, name: true, phone: true } },
        agent: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(deals);
  } catch (error) {
    next(error);
  }
};

// POST /api/deals
export const createDeal = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, dealValue, commissionPercent, propertyId, clientId, agentId, leadId, expectedCloseDate, notes } = req.body;
    const pct = parseFloat(commissionPercent) || 2;
    const val = parseFloat(dealValue);
    const commissionAmount = (val * pct) / 100;

    const deal = await prisma.deal.create({
      data: {
        title,
        dealValue: val,
        commissionPercent: pct,
        commissionAmount,
        propertyId: propertyId || null,
        clientId: clientId || null,
        agentId: agentId || null,
        leadId: leadId || null,
        expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate) : null,
        notes: notes || null,
      },
      include: {
        property: { select: { id: true, title: true } },
        client: { select: { id: true, name: true } },
        agent: { select: { id: true, name: true } },
      },
    });

    // Log activity
    const userId = (req as any).user?.id;
    if (userId) {
      await prisma.activity.create({
        data: {
          type: 'NOTE',
          notes: `Deal "${deal.title}" was created with value $${val.toLocaleString()}`,
          userId,
          relatedEntityType: 'DEAL',
          relatedEntityId: deal.id,
        }
      });
    }

    // Notify assigned agent
    if (agentId) {
      await prisma.notification.create({
        data: {
          message: `A new deal "${deal.title}" has been created and assigned to you.`,
          userId: agentId,
        }
      });
    }

    res.status(201).json(deal);
  } catch (error) {
    next(error);
  }
};

// PUT /api/deals/:id
export const updateDeal = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const data: any = { ...req.body };

    if (data.dealValue) data.dealValue = parseFloat(data.dealValue);
    if (data.commissionPercent) data.commissionPercent = parseFloat(data.commissionPercent);
    if (data.dealValue && data.commissionPercent) {
      data.commissionAmount = (data.dealValue * data.commissionPercent) / 100;
    }
    if (data.expectedCloseDate) data.expectedCloseDate = new Date(data.expectedCloseDate);
    if (data.actualCloseDate) data.actualCloseDate = new Date(data.actualCloseDate);

    const deal = await prisma.deal.update({
      where: { id },
      data,
      include: {
        property: { select: { id: true, title: true } },
        client: { select: { id: true, name: true } },
        agent: { select: { id: true, name: true } },
      },
    });
    res.json(deal);
  } catch (error) {
    next(error);
  }
};

// PUT /api/deals/:id/stage
export const moveDealStage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { stage } = req.body;

    const oldDeal = await prisma.deal.findUnique({ where: { id } });
    const data: any = { stage, stageChangedAt: new Date() };
    if (stage === 'CLOSED') data.actualCloseDate = new Date();

    const deal = await prisma.deal.update({
      where: { id },
      data,
      include: {
        property: { select: { id: true, title: true } },
        client: { select: { id: true, name: true } },
        agent: { select: { id: true, name: true } },
      },
    });

    // Log activity
    const userId = (req as any).user?.id;
    if (userId) {
      await prisma.activity.create({
        data: {
          type: 'NOTE',
          notes: `Deal stage changed from ${oldDeal?.stage || 'unknown'} to ${stage}`,
          userId,
          relatedEntityType: 'DEAL',
          relatedEntityId: id,
        }
      });
    }

    // Notify agent on deal closed
    if (deal.agentId) {
      await prisma.notification.create({
        data: {
          message: `Deal "${deal.title}" has been moved to ${stage}.`,
          userId: deal.agentId,
        }
      });
    }

    res.json(deal);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/deals/:id
export const deleteDeal = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    await prisma.deal.delete({ where: { id } });
    res.json({ message: 'Deal removed' });
  } catch (error) {
    next(error);
  }
};

// GET /api/deals/stats
export const getDealStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const activeDeals = await prisma.deal.count({ where: { stage: { notIn: ['CLOSED', 'LOST'] } } });

    const pipelineValue = await prisma.deal.aggregate({
      where: { stage: { notIn: ['LOST'] } },
      _sum: { dealValue: true },
    });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const closedThisMonth = await prisma.deal.count({
      where: { stage: 'CLOSED', actualCloseDate: { gte: startOfMonth } },
    });

    const totalCommission = await prisma.deal.aggregate({
      where: { stage: 'CLOSED' },
      _sum: { commissionAmount: true },
    });

    const byStage = await prisma.deal.groupBy({
      by: ['stage'],
      _count: { stage: true },
      _sum: { dealValue: true },
    });

    const stageCounts = byStage.reduce((acc: any, curr: any) => {
      acc[curr.stage] = { count: curr._count.stage, value: curr._sum.dealValue || 0 };
      return acc;
    }, {});

    res.json({
      activeDeals,
      pipelineValue: pipelineValue._sum.dealValue || 0,
      closedThisMonth,
      totalCommission: totalCommission._sum.commissionAmount || 0,
      stageCounts,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/deals/:id/documents
export const uploadDealDocuments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(400).json({ message: 'No files uploaded' });
      return;
    }

    const docUrls = files.map((f) => `/uploads/documents/${f.filename}`);

    const existing = await prisma.deal.findUnique({ where: { id }, select: { documents: true } });
    const merged = [...(existing?.documents || []), ...docUrls];

    const deal = await prisma.deal.update({
      where: { id },
      data: { documents: merged },
      include: {
        property: { select: { id: true, title: true } },
        client: { select: { id: true, name: true } },
        agent: { select: { id: true, name: true } },
      },
    });

    res.json(deal);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/deals/:id/documents
export const removeDealDocument = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { url } = req.body;

    const existing = await prisma.deal.findUnique({ where: { id }, select: { documents: true } });
    const filtered = (existing?.documents || []).filter((d) => d !== url);

    const deal = await prisma.deal.update({
      where: { id },
      data: { documents: filtered },
      include: {
        property: { select: { id: true, title: true } },
        client: { select: { id: true, name: true } },
        agent: { select: { id: true, name: true } },
      },
    });

    res.json(deal);
  } catch (error) {
    next(error);
  }
};

// GET /api/deals/:id/activities
export const getDealActivities = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const activities = await prisma.activity.findMany({
      where: { relatedEntityType: 'DEAL', relatedEntityId: id },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(activities);
  } catch (error) {
    next(error);
  }
};

// POST /api/deals/:id/activities
export const createDealActivity = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { type, notes, userId } = req.body;
    const activity = await prisma.activity.create({
      data: {
        type,
        notes: notes || null,
        userId,
        relatedEntityType: 'DEAL',
        relatedEntityId: id,
      },
      include: { user: { select: { id: true, name: true } } },
    });
    res.status(201).json(activity);
  } catch (error) {
    next(error);
  }
};
