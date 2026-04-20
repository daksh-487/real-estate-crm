import { Request, Response, NextFunction } from 'express';
import { LeadStatus, LeadSource, PropertyType } from '@prisma/client';
import { prisma } from '../lib/prisma';

// GET /api/leads
export const getLeads = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, agent, source, search } = req.query;
    
    let whereClause: any = {};
    
    if (status) whereClause.status = status as LeadStatus;
    if (agent) whereClause.assignedAgentId = agent as string;
    if (source) whereClause.source = source as LeadSource;
    if (search) {
      whereClause.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const leads = await prisma.lead.findMany({
      where: whereClause,
      include: {
        assignedAgent: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(leads);
  } catch (error) {
    next(error);
  }
};

// POST /api/leads
export const createLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lead = await prisma.lead.create({
      data: req.body,
      include: {
        assignedAgent: {
          select: { id: true, name: true }
        }
      }
    });

    // Log activity
    const userId = (req as any).user?.id;
    if (userId) {
      await prisma.activity.create({
        data: {
          type: 'NOTE',
          notes: `Lead "${lead.name}" was created`,
          userId,
          relatedEntityType: 'LEAD',
          relatedEntityId: lead.id,
        }
      });
    }

    // Notify assigned agent
    if (lead.assignedAgentId) {
      await prisma.notification.create({
        data: {
          message: `New lead "${lead.name}" has been assigned to you.`,
          userId: lead.assignedAgentId,
        }
      });
    }

    res.status(201).json(lead);
  } catch (error) {
    next(error);
  }
};

// PUT /api/leads/:id
export const updateLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const oldLead = await prisma.lead.findUnique({ where: { id } });
    const lead = await prisma.lead.update({
      where: { id },
      data: req.body,
      include: {
        assignedAgent: {
          select: { id: true, name: true }
        }
      }
    });

    // Log status change activity
    const userId = (req as any).user?.id;
    if (userId && oldLead && req.body.status && oldLead.status !== req.body.status) {
      await prisma.activity.create({
        data: {
          type: 'NOTE',
          notes: `Lead status changed from ${oldLead.status} to ${req.body.status}`,
          userId,
          relatedEntityType: 'LEAD',
          relatedEntityId: id,
        }
      });
    }

    res.json(lead);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/leads/:id
export const deleteLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    await prisma.lead.delete({
      where: { id }
    });
    res.json({ message: 'Lead removed' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/leads/:id/assign
export const assignLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { assignedAgentId } = req.body;
    const lead = await prisma.lead.update({
      where: { id },
      data: { assignedAgentId },
      include: {
        assignedAgent: {
          select: { id: true, name: true }
        }
      }
    });

    // Notify the newly assigned agent
    if (assignedAgentId) {
      await prisma.notification.create({
        data: {
          message: `Lead "${lead.name}" has been assigned to you.`,
          userId: assignedAgentId,
        }
      });
    }

    // Log activity
    const userId = (req as any).user?.id;
    if (userId) {
      await prisma.activity.create({
        data: {
          type: 'NOTE',
          notes: `Lead "${lead.name}" was assigned to ${lead.assignedAgent?.name || 'an agent'}`,
          userId,
          relatedEntityType: 'LEAD',
          relatedEntityId: id,
        }
      });
    }

    res.json(lead);
  } catch (error) {
    next(error);
  }
};

// GET /api/leads/stats
export const getLeadStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const totalLeads = await prisma.lead.count();
    
    // Start of today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const newToday = await prisma.lead.count({
      where: { createdAt: { gte: startOfToday } }
    });

    const closedLeads = await prisma.lead.count({
      where: { status: 'CLOSED' }
    });
    
    const conversionRate = totalLeads === 0 ? 0 : Math.round((closedLeads / totalLeads) * 100);

    // Grouping for pipeline breakdown
    const groupByStatus = await prisma.lead.groupBy({
      by: ['status'],
      _count: {
        status: true,
      },
    });

    // Format groupBy
    const statusCounts = groupByStatus.reduce((acc: any, curr: any) => {
      acc[curr.status] = curr._count.status;
      return acc;
    }, {});

    res.json({
      totalLeads,
      newToday,
      conversionRate,
      statusCounts
    });
  } catch (error) {
    next(error);
  }
};
