import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { EmptyState } from '@/components/ui/shared';
import { CalendarCheck, Plus, X, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const GRADIENTS: Record<string, string> = {
  blue: 'linear-gradient(195deg, #5b73e8, #3553d1)',
  dark: 'linear-gradient(195deg, #42424a, #191919)',
};

interface FollowUp {
  id: string; type: string; notes: string; scheduledAt: string;
  relatedEntityType: string; relatedEntityId: string; entityName?: string;
  completed?: boolean;
}

export default function FollowUpsPage() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ type: 'CALL', notes: '', scheduledAt: '', relatedEntityType: 'LEAD', relatedEntityId: '' });

  useEffect(() => { fetchFollowUps(); }, []);

  const fetchFollowUps = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/activities/follow-ups');
      setFollowUps(data);
    } catch { toast.error('Failed to load follow-ups'); }
    finally { setLoading(false); }
  };

  const createFollowUp = async () => {
    try {
      await api.post('/activities', { ...form, scheduledAt: new Date(form.scheduledAt).toISOString() });
      toast.success('Follow-up scheduled!');
      setShowModal(false);
      setForm({ type: 'CALL', notes: '', scheduledAt: '', relatedEntityType: 'LEAD', relatedEntityId: '' });
      fetchFollowUps();
    } catch { toast.error('Failed to create follow-up'); }
  };

  const now = new Date();
  const overdue = followUps.filter(f => new Date(f.scheduledAt) < now);
  const upcoming = followUps.filter(f => new Date(f.scheduledAt) >= now);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-[22px] font-bold text-gray-800">Follow-ups</h4>
          <p className="text-sm text-gray-500 mt-0.5">Manage all your upcoming and overdue reminders.</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-lg shadow-md transition-colors"
          style={{ background: GRADIENTS.blue }}>
          <Plus size={15} /> Schedule Follow-up
        </button>
      </div>

      {/* Overdue */}
      {overdue.length > 0 && (
        <div className="mat-card overflow-visible animate-slide-up">
          <div className="chart-header flex items-center gap-2" style={{ background: 'linear-gradient(195deg, #EF5350, #E53935)' }}>
            <AlertCircle size={18} className="text-white" />
            <div>
              <h6 className="text-white font-bold text-sm">Overdue ({overdue.length})</h6>
              <p className="text-white/70 text-xs">Action required immediately</p>
            </div>
          </div>
          <div className="pt-4">
            {overdue.map(fu => (
              <div key={fu.id} className="flex items-start gap-3 px-5 py-3.5 border-b border-gray-50 hover:bg-red-50/30 transition-colors">
                <div className="w-9 h-9 mt-0.5 rounded-lg flex items-center justify-center bg-red-100 text-red-500 flex-shrink-0">
                  <AlertCircle size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-red-700">{fu.notes || 'Follow-up reminder'}</p>
                  <div className="flex items-center gap-3 mt-1 text-[11px] text-gray-400">
                    <span className="bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider">{fu.type}</span>
                    <span className="flex items-center gap-1"><Clock size={10} />{new Date(fu.scheduledAt).toLocaleDateString()} {new Date(fu.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming */}
      <div className="mat-card overflow-visible animate-slide-up" style={{ animationDelay: '120ms' }}>
        <div className="chart-header flex items-center gap-2" style={{ background: GRADIENTS.dark }}>
          <CalendarCheck size={18} className="text-white" />
          <div>
            <h6 className="text-white font-bold text-sm">All Follow-ups ({followUps.length})</h6>
            <p className="text-white/70 text-xs">Upcoming scheduled reminders</p>
          </div>
        </div>
        <div className="pt-4">
          {loading ? (
            <div className="animate-pulse space-y-3 px-5 pb-4">
              {[0,1,2].map(i => <div key={i} className="h-12 bg-gray-100 rounded-lg" />)}
            </div>
          ) : upcoming.length === 0 && overdue.length === 0 ? (
            <EmptyState icon={CalendarCheck} title="No follow-ups scheduled" description="Create one to get started." />
          ) : upcoming.length === 0 ? (
            <div className="text-center text-gray-400 text-sm py-8">All follow-ups are overdue. Catch up!</div>
          ) : (
            upcoming.map(fu => (
              <div key={fu.id} className="flex items-start gap-3 px-5 py-3.5 border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <div className="w-9 h-9 mt-0.5 rounded-lg flex items-center justify-center bg-blue-100 text-blue-500 flex-shrink-0">
                  <CheckCircle2 size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-gray-700">{fu.notes || 'Follow-up reminder'}</p>
                  <div className="flex items-center gap-3 mt-1 text-[11px] text-gray-400">
                    <span className="bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider">{fu.type}</span>
                    <span className="flex items-center gap-1"><Clock size={10} />{new Date(fu.scheduledAt).toLocaleDateString()} {new Date(fu.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6 space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">Schedule Follow-up</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div><label className="block text-xs text-gray-400 mb-1 font-medium">Type</label>
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500">
                  <option value="CALL">Call</option><option value="EMAIL">Email</option><option value="MEETING">Meeting</option><option value="NOTE">Note</option>
                </select></div>
              <div><label className="block text-xs text-gray-400 mb-1 font-medium">Date & Time</label>
                <input type="datetime-local" value={form.scheduledAt} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500" /></div>
              <div><label className="block text-xs text-gray-400 mb-1 font-medium">Notes</label>
                <textarea rows={3} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 resize-none" /></div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg">Cancel</button>
              <button onClick={createFollowUp} className="px-4 py-2 text-sm font-medium text-white rounded-lg shadow-md" style={{ background: GRADIENTS.blue }}>Schedule</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
