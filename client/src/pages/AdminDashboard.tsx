import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '@/lib/axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell,  AreaChart, Area, ComposedChart
} from 'recharts';
import { TrendingUp, TrendingDown, UserPlus, Building, DollarSign, Briefcase, ArrowUpRight, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SkeletonCard, SkeletonChart } from '@/components/ui/shared';

const GRADIENTS = {
  primary: 'linear-gradient(195deg, #5b73e8, #3553d1)',
  success: 'linear-gradient(195deg, #66BB6A, #43A047)',
  info: 'linear-gradient(195deg, #49a3f1, #1A73E8)',
  warning: 'linear-gradient(195deg, #FFA726, #FB8C00)',
  danger: 'linear-gradient(195deg, #EF5350, #E53935)',
  rose: 'linear-gradient(195deg, #EC407A, #D81B60)',
  dark: 'linear-gradient(195deg, #42424a, #191919)',
};

const PIE_COLORS = ['#5b73e8', '#66BB6A', '#EC407A', '#FFA726', '#49a3f1'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDashboardStats(); }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get('/reports/dashboard');
      setData(response.data);
    } catch (err) {
      console.error('Error fetching dashboard stats', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {[0,1,2,3].map(i => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[0,1,2].map(i => <SkeletonChart key={i} />)}
        </div>
      </div>
    );
  }

  if (!data) return <div className="text-center text-gray-500 py-20">Error loading dashboard.</div>;

  const kpis = [
    {
      title: "Total Leads",
      value: data.kpis.leads.current,
      growth: data.kpis.leads.growth,
      icon: UserPlus,
      gradient: GRADIENTS.primary,
      prefix: '',
    },
    {
      title: "Properties Listed",
      value: data.kpis.properties.current,
      growth: data.kpis.properties.growth,
      icon: Building,
      gradient: GRADIENTS.success,
      prefix: '',
    },
    {
      title: "Revenue Closed",
      value: data.kpis.revenue.current,
      growth: data.kpis.revenue.growth,
      icon: DollarSign,
      gradient: GRADIENTS.info,
      prefix: '$',
    },
    {
      title: "Commission Earned",
      value: data.kpis.commission.current,
      growth: data.kpis.commission.growth,
      icon: Briefcase,
      gradient: GRADIENTS.warning,
      prefix: '$',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h4 className="text-[22px] font-bold text-gray-800">Dashboard</h4>
        <p className="text-sm text-gray-500 mt-0.5">Welcome back, {user?.name}. Here's your business overview.</p>
      </div>

      {/* KPI Cards — Material style with floating gradient icons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="mat-card p-4 pt-3 animate-slide-up" style={{ animationDelay: `${idx * 80}ms` }}>
            <div className="flex justify-between items-start">
              <div className="pt-2">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{kpi.title}</p>
                <h3 className="text-2xl font-bold text-gray-800 mt-1">
                  {kpi.prefix}{typeof kpi.value === 'number' ? kpi.value.toLocaleString() : kpi.value}
                </h3>
              </div>
              <div className="gradient-icon-box" style={{ background: kpi.gradient }}>
                <kpi.icon size={22} />
              </div>
            </div>
            <hr className="border-gray-100 my-3" />
            <div className="flex items-center gap-1.5">
              {Number(kpi.growth) >= 0 ? (
                <span className="flex items-center text-xs font-semibold text-green-500"><TrendingUp size={13} className="mr-0.5" />+{kpi.growth}%</span>
              ) : (
                <span className="flex items-center text-xs font-semibold text-red-500"><TrendingDown size={13} className="mr-0.5" />{kpi.growth}%</span>
              )}
              <span className="text-xs text-gray-400">than last month</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue — Bar Chart */}
        <div className="mat-card overflow-visible animate-slide-up" style={{ animationDelay: '320ms' }}>
          <div className="chart-header" style={{ background: GRADIENTS.dark }}>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={data.charts.monthlySales} barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <RechartsTooltip contentStyle={{ background: '#1a1a2e', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                <Bar dataKey="revenue" fill="rgba(255,255,255,0.85)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="p-4 pt-5">
            <h6 className="text-base font-bold text-gray-800">Monthly Revenue</h6>
            <p className="text-xs text-gray-400 mt-0.5">Last 6 months performance</p>
            <hr className="border-gray-100 my-3" />
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock size={12} /> updated just now
            </div>
          </div>
        </div>

        {/* Lead Sources — Donut Chart */}
        <div className="mat-card overflow-visible animate-slide-up" style={{ animationDelay: '400ms' }}>
          <div className="chart-header" style={{ background: GRADIENTS.success }}>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={data.charts.leadSources} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={75} strokeWidth={2} stroke="rgba(255,255,255,0.3)">
                  {data.charts.leadSources.map((_: any, i: number) => (
                    <Cell key={i} fill={i === 0 ? 'rgba(255,255,255,0.9)' : `rgba(255,255,255,${0.7 - i * 0.12})`} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ background: '#1a1a2e', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="p-4 pt-5">
            <h6 className="text-base font-bold text-gray-800">Lead Sources</h6>
            <p className="text-xs text-gray-400 mt-0.5">Distribution by channel</p>
            <hr className="border-gray-100 my-3" />
            <div className="flex flex-wrap gap-3">
              {data.charts.leadSources.map((s: any, i: number) => (
                <div key={i} className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {s.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="mat-card overflow-visible animate-slide-up" style={{ animationDelay: '480ms' }}>
          <div className="chart-header" style={{ background: GRADIENTS.info }}>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={data.charts.funnelData}>
                <defs>
                  <linearGradient id="funnelGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgba(255,255,255,0.4)" />
                    <stop offset="95%" stopColor="rgba(255,255,255,0.05)" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <RechartsTooltip contentStyle={{ background: '#1a1a2e', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                <Area type="monotone" dataKey="value" stroke="rgba(255,255,255,0.9)" strokeWidth={2} fill="url(#funnelGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="p-4 pt-5">
            <h6 className="text-base font-bold text-gray-800">Conversion Funnel</h6>
            <p className="text-xs text-gray-400 mt-0.5">Lead to deal pipeline</p>
            <hr className="border-gray-100 my-3" />
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock size={12} /> campaign data
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions + Agent Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="mat-card p-5 animate-slide-up" style={{ animationDelay: '560ms' }}>
          <h6 className="text-base font-bold text-gray-800 mb-4">Quick Actions</h6>
          <div className="space-y-3">
            <button onClick={() => navigate('/leads')} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all group">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white" style={{ background: GRADIENTS.primary }}>
                <UserPlus size={16} />
              </div>
              <div className="text-left flex-1">
                <p className="text-sm font-semibold text-gray-700 group-hover:text-blue-700">Add New Lead</p>
                <p className="text-xs text-gray-400">Create and assign a lead</p>
              </div>
              <ArrowUpRight size={14} className="text-gray-300 group-hover:text-blue-500" />
            </button>
            <button onClick={() => navigate('/properties')} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-gray-100 hover:border-green-200 hover:bg-green-50/50 transition-all group">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white" style={{ background: GRADIENTS.success }}>
                <Building size={16} />
              </div>
              <div className="text-left flex-1">
                <p className="text-sm font-semibold text-gray-700 group-hover:text-green-700">List Property</p>
                <p className="text-xs text-gray-400">Add a new listing</p>
              </div>
              <ArrowUpRight size={14} className="text-gray-300 group-hover:text-green-500" />
            </button>
            <button onClick={() => navigate('/deals')} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-gray-100 hover:border-orange-200 hover:bg-orange-50/50 transition-all group">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white" style={{ background: GRADIENTS.warning }}>
                <DollarSign size={16} />
              </div>
              <div className="text-left flex-1">
                <p className="text-sm font-semibold text-gray-700 group-hover:text-orange-700">Create Deal</p>
                <p className="text-xs text-gray-400">Start a new transaction</p>
              </div>
              <ArrowUpRight size={14} className="text-gray-300 group-hover:text-orange-500" />
            </button>
          </div>
        </div>

        {/* Agent Performance Table */}
        <div className="lg:col-span-2 mat-card overflow-visible animate-slide-up" style={{ animationDelay: '640ms' }}>
          <div className="chart-header flex items-center justify-between" style={{ background: GRADIENTS.dark }}>
            <div>
              <h6 className="text-white font-bold text-sm">Agent Performance</h6>
              <p className="text-white/60 text-xs mt-0.5">Team overview this month</p>
            </div>
          </div>
          <div className="p-0 pt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-[10px] text-gray-400 uppercase tracking-wider px-4 py-2 font-semibold">Agent</th>
                  <th className="text-left text-[10px] text-gray-400 uppercase tracking-wider px-4 py-2 font-semibold">Leads</th>
                  <th className="text-left text-[10px] text-gray-400 uppercase tracking-wider px-4 py-2 font-semibold">Deals Closed</th>
                  <th className="text-left text-[10px] text-gray-400 uppercase tracking-wider px-4 py-2 font-semibold">Revenue</th>
                  <th className="text-left text-[10px] text-gray-400 uppercase tracking-wider px-4 py-2 font-semibold">Commission</th>
                </tr>
              </thead>
              <tbody>
                {data.agentPerformance?.map((agent: any) => (
                  <tr key={agent.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: GRADIENTS.primary }}>
                          {agent.name.charAt(0)}
                        </div>
                        <span className="font-semibold text-gray-700 text-[13px]">{agent.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-[13px]">{agent.leadsAssigned}</td>
                    <td className="px-4 py-3 text-gray-600 text-[13px]">{agent.dealsClosed}</td>
                    <td className="px-4 py-3 font-semibold text-gray-700 text-[13px]">${agent.revenueGenerated.toLocaleString()}</td>
                    <td className="px-4 py-3 text-green-600 font-semibold text-[13px]">${agent.commissionEarned.toLocaleString()}</td>
                  </tr>
                ))}
                {(!data.agentPerformance || data.agentPerformance.length === 0) && (
                  <tr><td colSpan={5} className="text-center text-gray-400 py-8">No agents yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
