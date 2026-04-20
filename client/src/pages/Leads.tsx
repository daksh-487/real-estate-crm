import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { SkeletonTable, EmptyState } from '@/components/ui/shared';
import { Search, Plus, X, Users, CheckCircle2, CircleDollarSign, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

const GRADIENTS: Record<string, string> = {
  primary: 'linear-gradient(195deg, #5b73e8, #3553d1)',
  success: 'linear-gradient(195deg, #66BB6A, #43A047)',
  info: 'linear-gradient(195deg, #49a3f1, #1A73E8)',
  purple: 'linear-gradient(195deg, #AB47BC, #8E24AA)',
};

const STATUS_BADGE: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-700',
  CONTACTED: 'bg-amber-100 text-amber-700',
  QUALIFIED: 'bg-purple-100 text-purple-700',
  NEGOTIATING: 'bg-orange-100 text-orange-700',
  CLOSED: 'bg-emerald-100 text-emerald-700',
  LOST: 'bg-red-100 text-red-700',
};

export default function Leads() {
  const [leads, setLeads] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ totalLeads: 0, newToday: 0, conversionRate: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', email: '', phone: '', source: 'WEBSITE', status: 'NEW', propertyType: 'RESIDENTIAL', budgetMax: '' });

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const [leadsRes, statsRes] = await Promise.all([api.get(`/leads?search=${search}`), api.get('/leads/stats')]);
      setLeads(leadsRes.data); setStats(statsRes.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchLeads(); }, [search]);

  const handleAddLead = async (e: any) => {
    e.preventDefault();
    try {
      await api.post('/leads', { ...newLead, budgetMax: parseFloat(newLead.budgetMax) || null });
      toast.success('Lead created successfully');
      setIsAddOpen(false); setNewLead({ name: '', email: '', phone: '', source: 'WEBSITE', status: 'NEW', propertyType: 'RESIDENTIAL', budgetMax: '' });
      fetchLeads();
    } catch { toast.error('Failed to create lead'); }
  };

  const kpis = [
    { title: 'Total Leads', value: stats.totalLeads, icon: Users, gradient: GRADIENTS.primary },
    { title: 'New Today', value: `+${stats.newToday}`, icon: CircleDollarSign, gradient: GRADIENTS.success },
    { title: 'Conversion Rate', value: `${stats.conversionRate}%`, icon: CheckCircle2, gradient: GRADIENTS.purple },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h4 className="text-[22px] font-bold text-gray-800">Leads</h4>
          <p className="text-sm text-gray-500 mt-0.5">Manage and track your operational pipeline</p>
        </div>
        <button onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-white text-sm font-medium rounded-lg shadow-md"
          style={{ background: GRADIENTS.primary }}>
          <Plus size={15} /> Add New Lead
        </button>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {kpis.map((kpi, i) => (
          <div key={i} className="mat-card p-4 pt-3 animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex justify-between items-start">
              <div className="pt-2">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{kpi.title}</p>
                <h3 className="text-2xl font-bold text-gray-800 mt-1">{kpi.value}</h3>
              </div>
              <div className="gradient-icon-box" style={{ background: kpi.gradient }}><kpi.icon size={22} /></div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="mat-card overflow-visible animate-slide-up" style={{ animationDelay: '240ms' }}>
        <div className="chart-header flex items-center justify-between" style={{ background: 'linear-gradient(195deg, #42424a, #191919)' }}>
          <div>
            <h6 className="text-white font-bold text-sm">Lead Pipeline</h6>
            <p className="text-white/60 text-xs mt-0.5">{leads.length} total leads</p>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
            <input placeholder="Search leads..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="bg-white/10 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-white/40 outline-none focus:border-white/30 w-60" />
          </div>
        </div>
        <div className="pt-2 overflow-x-auto">
          {loading ? <SkeletonTable rows={6} cols={6} /> : leads.length === 0 ?
            <EmptyState icon={UserPlus} title="No leads found" description="Add your first lead to get started." /> : (
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-100">
                {['Prospect', 'Contact', 'Source', 'Status', 'Budget', 'Actions'].map(h => (
                  <th key={h} className={`text-[10px] text-gray-400 uppercase tracking-wider px-5 py-3 font-semibold ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {leads.map(lead => (
                  <tr key={lead.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => setSelectedLead(lead)}>
                    <td className="px-5 py-3.5 font-semibold text-gray-700 text-[13px]">{lead.name}</td>
                    <td className="px-5 py-3.5">
                      <div className="text-[13px] text-gray-600">{lead.email}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">{lead.phone}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 bg-gray-100 px-2 py-1 rounded">{lead.source}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-[11px] px-2.5 py-1 rounded-md font-semibold ${STATUS_BADGE[lead.status] || 'bg-gray-100 text-gray-600'}`}>{lead.status}</span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-gray-700 text-[13px]">{lead.budgetMax ? `$${lead.budgetMax.toLocaleString()}` : '—'}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); }}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium px-3 py-1.5 rounded-lg border border-gray-200 hover:border-blue-200 hover:bg-blue-50/50 transition-all">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Slide-over Detail */}
      {selectedLead && (
        <>
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={() => setSelectedLead(null)} />
          <div className="fixed inset-y-0 right-0 w-full md:w-[460px] bg-white shadow-2xl z-50 flex flex-col animate-fade-in">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-800">Lead Details</h2>
              <button onClick={() => setSelectedLead(null)} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <X size={16} className="text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold" style={{ background: GRADIENTS.primary }}>
                  {selectedLead.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{selectedLead.name}</h3>
                  <p className="text-sm text-gray-400 mt-0.5">{selectedLead.email} · {selectedLead.phone}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Status', val: <span className={`text-[11px] px-2.5 py-1 rounded-md font-semibold ${STATUS_BADGE[selectedLead.status]}`}>{selectedLead.status}</span> },
                  { label: 'Source', val: selectedLead.source },
                  { label: 'Budget', val: selectedLead.budgetMax ? `$${selectedLead.budgetMax.toLocaleString()}` : 'Flexible' },
                  { label: 'Interest', val: selectedLead.propertyType },
                ].map((item, i) => (
                  <div key={i} className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{item.label}</p>
                    <p className="text-sm font-semibold text-gray-700">{item.val}</p>
                  </div>
                ))}
              </div>
              <div>
                <h4 className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Notes</h4>
                <div className="bg-gray-50 p-4 rounded-xl text-sm text-gray-600 min-h-24 leading-relaxed">
                  {selectedLead.notes || 'No notes recorded for this lead.'}
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100">
              <button className="w-full py-3 text-white text-sm font-semibold rounded-lg shadow-md" style={{ background: GRADIENTS.primary }}>Log Activity</button>
            </div>
          </div>
        </>
      )}

      {/* Add Lead Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-800">Add New Lead</h2>
              <button onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddLead}>
              <div className="p-6 space-y-4">
                <div><label className="block text-xs text-gray-400 mb-1.5 font-medium">Full Name</label>
                  <input required value={newLead.name} onChange={e => setNewLead({...newLead, name: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1.5 font-medium">Email</label>
                    <input type="email" required value={newLead.email} onChange={e => setNewLead({...newLead, email: e.target.value})}
                      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200" /></div>
                  <div><label className="block text-xs text-gray-400 mb-1.5 font-medium">Phone</label>
                    <input required value={newLead.phone} onChange={e => setNewLead({...newLead, phone: e.target.value})}
                      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200" /></div>
                </div>
                <div><label className="block text-xs text-gray-400 mb-1.5 font-medium">Max Budget</label>
                  <input type="number" value={newLead.budgetMax} onChange={e => setNewLead({...newLead, budgetMax: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200" /></div>
              </div>
              <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white rounded-lg shadow-md" style={{ background: GRADIENTS.success }}>Create Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
