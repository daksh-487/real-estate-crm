import { Request, Response } from 'express';
import { DealStage } from '@prisma/client';
import { prisma } from '../lib/prisma';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const leadsThisMonth = await prisma.lead.count({
      where: { createdAt: { gte: firstDayOfMonth } }
    });
    const leadsLastMonth = await prisma.lead.count({
      where: {
        createdAt: { gte: firstDayOfLastMonth, lte: lastDayOfLastMonth }
      }
    });

    const leadGrowth = leadsLastMonth === 0 ? 100 : ((leadsThisMonth - leadsLastMonth) / leadsLastMonth) * 100;

    const activeDeals = await prisma.deal.count({
        where: {
            stage: { notIn: [DealStage.CLOSED, DealStage.LOST] }
        }
    });

    const pipelineThisMonth = await prisma.deal.aggregate({
      _sum: { dealValue: true, commissionAmount: true },
      where: {
        stage: DealStage.CLOSED,
        updatedAt: { gte: firstDayOfMonth }
      }
    });
    
    const pipelineLastMonth = await prisma.deal.aggregate({
        _sum: { dealValue: true, commissionAmount: true },
        where: {
          stage: DealStage.CLOSED,
          updatedAt: { gte: firstDayOfLastMonth, lte: lastDayOfLastMonth }
        }
    });

    const revenueThisMonth = pipelineThisMonth._sum.dealValue || 0;
    const revenueLastMonth = pipelineLastMonth._sum.dealValue || 0;
    const revenueGrowth = revenueLastMonth === 0 ? 0 : ((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100;

    const commissionThisMonth = pipelineThisMonth._sum.commissionAmount || 0;
    const commissionLastMonth = pipelineLastMonth._sum.commissionAmount || 0;
    const commissionGrowth = commissionLastMonth === 0 ? 0 : ((commissionThisMonth - commissionLastMonth) / commissionLastMonth) * 100;

    const propertiesListedThisMonth = await prisma.property.count({
      where: { createdAt: { gte: firstDayOfMonth } }
    });
    const propertiesListedLastMonth = await prisma.property.count({
        where: { createdAt: { gte: firstDayOfLastMonth, lte: lastDayOfLastMonth } }
    });
    const propertyGrowth = propertiesListedLastMonth === 0 ? 100 : ((propertiesListedThisMonth - propertiesListedLastMonth) / propertiesListedLastMonth) * 100;

    const leadsBySource = await prisma.lead.groupBy({
      by: ['source'],
      _count: true
    });

    const monthlySales = [];
    for (let i = 5; i >= 0; i--) {
        const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
        
        const stats = await prisma.deal.aggregate({
            _sum: { dealValue: true },
            _count: true,
            where: { stage: DealStage.CLOSED, updatedAt: { gte: start, lte: end } }
        });

        monthlySales.push({
            month: start.toLocaleString('default', { month: 'short' }),
            closedDeals: stats._count,
            revenue: stats._sum.dealValue || 0
        });
    }

    const funnelData = [
       { name: 'New Leads', value: await prisma.lead.count({ where: { status: 'NEW' } }) },
       { name: 'Contacted', value: await prisma.lead.count({ where: { status: 'CONTACTED' } }) },
       { name: 'Qualified', value: await prisma.lead.count({ where: { status: 'QUALIFIED' } }) },
       { name: 'Closed Deals', value: await prisma.deal.count({ where: { stage: 'CLOSED' } }) },
    ];

    const agents = await prisma.user.findMany({
        where: { role: { in: ['AGENT', 'MANAGER', 'ADMIN'] } },
        include: {
            assignedLeads: true,
            deals: true
        }
    });

    const agentPerformance = agents.map(agent => {
        const closedDeals = agent.deals.filter(d => d.stage === 'CLOSED');
        const revenue = closedDeals.reduce((sum, d) => sum + d.dealValue, 0);
        const commission = closedDeals.reduce((sum, d) => sum + d.commissionAmount, 0);
        
        return {
            id: agent.id,
            name: agent.name,
            leadsAssigned: agent.assignedLeads.length,
            dealsClosed: closedDeals.length,
            revenueGenerated: revenue,
            commissionEarned: commission
        };
    });

    return res.json({
        kpis: {
            leads: { current: leadsThisMonth, growth: leadGrowth.toFixed(1) },
            properties: { current: propertiesListedThisMonth, growth: propertyGrowth.toFixed(1) },
            activeDeals: { current: activeDeals, growth: 0 },
            revenue: { current: revenueThisMonth, growth: revenueGrowth.toFixed(1) },
            commission: { current: commissionThisMonth, growth: commissionGrowth.toFixed(1) },
        },
        charts: {
            leadSources: leadsBySource.map(l => ({ name: l.source, value: l._count })),
            monthlySales,
            funnelData
        },
        agentPerformance
    });

  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ message: "Failed to fetch dashboard statistics" });
  }
};

export const getReportsData = async (req: Request, res: Response) => {
    try {
        const { range } = req.query; // 'this_week', 'this_month', 'last_3_months', 'custom'
        const { startDate, endDate } = req.query;

        let start = new Date(0);
        let end = new Date();

        const now = new Date();
        if (range === 'this_week') {
            const day = now.getDay() || 7;
            start = new Date(now);
            start.setDate(now.getDate() - day + 1);
            start.setHours(0,0,0,0);
        } else if (range === 'this_month') {
            start = new Date(now.getFullYear(), now.getMonth(), 1);
        } else if (range === 'last_3_months') {
            start = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        } else if (range === 'custom' && startDate && endDate) {
            start = new Date(startDate as string);
            end = new Date(endDate as string);
            end.setHours(23, 59, 59, 999);
        }

        const deals = await prisma.deal.findMany({
            where: { createdAt: { gte: start, lte: end } },
            include: { agent: true, client: true, property: true }
        });

        const leads = await prisma.lead.findMany({
             where: { createdAt: { gte: start, lte: end } },
             include: { assignedAgent: true }
        });

        const agents = await prisma.user.findMany({
            include: {
                deals: { where: { createdAt: { gte: start, lte: end } } },
                assignedLeads: { where: { createdAt: { gte: start, lte: end } } }
            }
        });

        const agentReport = agents.map(agent => {
            const closedDeals = agent.deals.filter(d => d.stage === 'CLOSED');
            const totalRevenue = closedDeals.reduce((sum, d) => sum + d.dealValue, 0);
            return {
                agentName: agent.name,
                role: agent.role,
                leadsAssigned: agent.assignedLeads.length,
                dealsTotal: agent.deals.length,
                dealsClosed: closedDeals.length,
                totalRevenue
            };
        });

        res.json({
            deals: deals.map(d => ({
                id: d.id,
                title: d.title,
                value: d.dealValue,
                stage: d.stage,
                agent: d.agent?.name || 'Unassigned',
                client: d.client?.name || 'Unknown',
                date: d.createdAt
            })),
            leads: leads.map(l => ({
                id: l.id,
                name: l.name,
                source: l.source,
                status: l.status,
                agent: l.assignedAgent?.name || 'Unassigned',
                date: l.createdAt
            })),
            agents: agentReport
        });
    } catch(err) {
        console.error("Error fetching reports data", err);
        res.status(500).json({ message: "Failed to fetch reports data" });
    }
};
