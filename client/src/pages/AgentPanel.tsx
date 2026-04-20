import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '@/lib/axios';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp, Target, DollarSign, CalendarClock, AlertCircle,
  ChevronRight, Phone, Mail, Clock
} from 'lucide-react';
import { SkeletonCard, SkeletonTable, EmptyState } from '@/components/ui/shared';

const GRADIENTS: Record<string, string> = {
  blue: 'linear-gradient(195deg, #5b73e8, #3553d1)',
  green: 'linear-gradient(195deg, #66BB6A, #43A047)',
  purple: 'linear-gradient(195deg, #AB47BC, #8E24AA)',
  orange: 'linear-gradient(195deg, #FFA726, #FB8C00)',
};

interface Lead { id: string; name: string; email?: string; phone?: string; source: string; status: string; createdAt: string }
interface Deal { id: string; title: string; dealValue: number; stage: string; commissionAmount: number; property?: { title: string }; client?: { name: string } }
interface FollowUp { id: string; type: string; notes: string; scheduledAt: string; relatedEntityType: string; relatedEntityId: string; entityName: string }

const STATUS_COLORS: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-700',
  CONTACTED: 'bg-yellow-100 text-yellow-700',
  QUALIFIED: 'bg-green-100 text-green-700',
  NEGOTIATING: 'bg-purple-100 text-purple-700',
  CLOSED: 'bg-emerald-100 text-emerald-700',
  LOST: 'bg-red-100 text-red-700',
};

const STAGE_COLORS: Record<string, string> = {
  INQUIRY: 'bg-blue-100 text-blue-700',
  SITE_VISIT: 'bg-cyan-100 text-cyan-700',
  NEGOTIATION: 'bg-amber-100 text-amber-700',
  AGREEMENT: 'bg-purple-100 text-purple-700',
  REGISTRATION: 'bg-pink-100 text-pink-700',
  CLOSED: 'bg-emerald-100 text-emerald-700',
  LOST: 'bg-red-100 text-red-700',
};

export default function AgentPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [performance, setPerformance] = useState({ leadsConverted: 0, dealsClosed: 0, commissionEarned: 0, activeDeals: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAgentData(); }, []);

  const fetchAgentData = async () => {
    try {
      setLoading(true);
      const [leadsRes, dealsRes, followUpsRes] = await Promise.all([
        api.get(`/leads?agent=${user?.id}`), api.get(`/deals?agent=${user?.id}`), api.get('/activities/follow-ups?filter=today'),
      ]);
      const myLeads: Lead[] = leadsRes.data; const myDeals: Deal[] = dealsRes.data;
      setLeads(myLeads); setDeals(myDeals); setFollowUps(followUpsRes.data);
      const closedDeals = myDeals.filter(d => d.stage === 'CLOSED');
      setPerformance({
        leadsConverted: myLeads.filter(l => l.status === 'CLOSED').length,
        dealsClosed: closedDeals.length,
        commissionEarned: closedDeals.reduce((s, d) => s + d.commissionAmount, 0),
        activeDeals: myDeals.filter(d => d.stage !== 'CLOSED' && d.stage !== 'LOST').length,
      });
    } catch (err) { console.error('Error', err); } finally { setLoading(false); }
  };

  const updateLeadStatus = async (leadId: string, status: string) => {
    try { await api.put(`/leads/${leadId}`, { status }); setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status } : l)); } catch {}
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">{[0,1,2,3].map(i => <SkeletonCard key={i} />)}</div>
    </div>
  );

  const kpis = [
    { label: 'Leads Converted', value: performance.leadsConverted, icon: Target, gradient: GRADIENTS.blue },
    { label: 'Deals Closed', value: performance.dealsClosed, icon: TrendingUp, gradient: GRADIENTS.green },
    { label: 'Commission Earned', value: `$${performance.commissionEarned.toLocaleString()}`, icon: DollarSign, gradient: GRADIENTS.purple },
    { label: 'Active Deals', value: performance.activeDeals, icon: CalendarClock, gradient: GRADIENTS.orange },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h4 className="text-[22px] font-bold text-gray-800">Welcome back, {user?.name} 👋</h4>
        <p className="text-sm text-gray-500 mt-0.5">Here's your activity overview for today.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, i) => (
          <div key={i} className="mat-card p-4 pt-3 animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex justify-between items-start">
              <div className="pt-2">
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">{kpi.label}</p>
                <h3 className="text-2xl font-bold text-gray-800 mt-1">{kpi.value}</h3>
              </div>
              <div className="gradient-icon-box" style={{ background: kpi.gradient }}>
                <kpi.icon size={22} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Leads */}
        <div className="lg:col-span-2 mat-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h6 className="text-base font-bold text-gray-800">My Leads</h6>
            <span className="text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full font-medium">{leads.length} total</span>
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            {leads.length === 0 ? <EmptyState icon={Users} title="No leads assigned yet" /> :
              leads.map(lead => (
                <div key={lead.id} className="flex items-center justify-between px-5 py-3.5 border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-gray-700">{lead.name}</p>
                    <div className="flex items-center gap-3 mt-0.5 text-[11px] text-gray-400">
                      {lead.phone && <span className="flex items-center gap-1"><Phone size={10} />{lead.phone}</span>}
                      {lead.email && <span className="flex items-center gap-1"><Mail size={10} />{lead.email}</span>}
                    </div>
                  </div>
                  <select value={lead.status} onChange={e => updateLeadStatus(lead.id, e.target.value)}
                    className={`text-[11px] px-2.5 py-1 rounded-md font-medium border-0 cursor-pointer ${STATUS_COLORS[lead.status] || 'bg-gray-100 text-gray-600'}`}>
                    {['NEW','CONTACTED','QUALIFIED','NEGOTIATING','CLOSED','LOST'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              ))
            }
          </div>
        </div>

        {/* Today's Follow-ups */}
        <div className="mat-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h6 className="text-base font-bold text-gray-800">Today's Follow-ups</h6>
            <button onClick={() => navigate('/follow-ups')} className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-0.5">
              View all <ChevronRight size={13} />
            </button>
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            {followUps.length === 0 ? <EmptyState icon={CalendarClock} title="No follow-ups today" /> :
              followUps.map(fu => {
                const overdue = new Date(fu.scheduledAt) < new Date();
                return (
                  <div key={fu.id} className={`px-5 py-3.5 border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${overdue ? 'border-l-3 border-l-red-400' : ''}`}>
                    <div className="flex items-start gap-2.5">
                      {overdue && <AlertCircle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />}
                      <div className="flex-1">
                        <p className={`text-[13px] font-semibold ${overdue ? 'text-red-600' : 'text-gray-700'}`}>{fu.entityName}</p>
                        <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-2">{fu.notes}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[10px] uppercase tracking-wider text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{fu.relatedEntityType}</span>
                          <span className="text-[11px] text-gray-400 flex items-center gap-1"><Clock size={10} />{new Date(fu.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            }
          </div>
        </div>
      </div>

      {/* My Deals */}
      <div className="mat-card overflow-visible animate-slide-up" style={{ animationDelay: '400ms' }}>
        <div className="chart-header flex items-center justify-between" style={{ background: 'linear-gradient(195deg, #42424a, #191919)' }}>
          <div>
            <h6 className="text-white font-bold text-sm">My Deals</h6>
            <p className="text-white/60 text-xs mt-0.5">{deals.length} total deals</p>
          </div>
        </div>
        <div className="p-0 pt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-100">
              {['Deal Title','Value','Stage','Property','Client'].map(h => (
                <th key={h} className="text-left text-[10px] text-gray-400 uppercase tracking-wider px-5 py-2 font-semibold">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {deals.length === 0 ? <tr><td colSpan={5}><EmptyState icon={Handshake} title="No deals yet" /></td></tr> :
                deals.map(d => (
                  <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => navigate('/deals')}>
                    <td className="px-5 py-3 font-semibold text-gray-700 text-[13px]">{d.title}</td>
                    <td className="px-5 py-3 text-green-600 font-semibold text-[13px]">${d.dealValue.toLocaleString()}</td>
                    <td className="px-5 py-3"><span className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${STAGE_COLORS[d.stage] || 'bg-gray-100 text-gray-600'}`}>{d.stage.replace('_', ' ')}</span></td>
                    <td className="px-5 py-3 text-gray-500 text-[13px]">{d.property?.title || '—'}</td>
                    <td className="px-5 py-3 text-gray-500 text-[13px]">{d.client?.name || '—'}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Need to import these for the EmptyState
import { Users, Handshake } from 'lucide-react';
