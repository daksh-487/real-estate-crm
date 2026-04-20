import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { SkeletonTable, EmptyState, ConfirmDialog } from '@/components/ui/shared';
import { Users, Building, Percent, Plus, X, Pencil, Trash2, Shield, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

interface UserData { id: string; name: string; email: string; role: string; createdAt: string }

const ROLE_BADGE: Record<string, string> = {
  ADMIN: 'bg-red-100 text-red-700',
  MANAGER: 'bg-purple-100 text-purple-700',
  AGENT: 'bg-blue-100 text-blue-700',
};

const GRADIENTS: Record<string, string> = {
  blue: 'linear-gradient(195deg, #5b73e8, #3553d1)',
  green: 'linear-gradient(195deg, #66BB6A, #43A047)',
  orange: 'linear-gradient(195deg, #FFA726, #FB8C00)',
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'AGENT' });

  const [companyProfile, setCompanyProfile] = useState({
    name: 'PropCRM Realty', address: '123 Business Hub, Mumbai, Maharashtra 400001',
    phone: '+91 98765 43210', email: 'info@propcrm.in', gst: '27AABCP1234C1Z5',
  });
  const [commissionDefaults, setCommissionDefaults] = useState({
    residential: '2', commercial: '1.5', land: '3', rental: '8.33',
  });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try { setLoading(true); const { data } = await api.get('/auth/users'); setUsers(data); } catch { toast.error('Failed to load users'); } finally { setLoading(false); }
  };
  const handleSaveUser = async () => {
    try {
      if (editingUser) { await api.put(`/auth/users/${editingUser.id}`, { name: form.name, email: form.email, role: form.role }); toast.success('User updated'); }
      else { await api.post('/auth/register', form); toast.success('User created'); }
      setShowModal(false); setEditingUser(null); setForm({ name: '', email: '', password: '', role: 'AGENT' }); fetchUsers();
    } catch { toast.error('Failed to save user'); }
  };
  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    try { await api.delete(`/auth/users/${deleteTarget}`); toast.success('User deleted'); setDeleteTarget(null); fetchUsers(); } catch { toast.error('Failed to delete user'); }
  };
  const openEditModal = (user: UserData) => {
    setEditingUser(user); setForm({ name: user.name, email: user.email, password: '', role: user.role }); setShowModal(true);
  };

  const tabs = [
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'commission', label: 'Commission Rates', icon: Percent },
    { id: 'company', label: 'Company Profile', icon: Building },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h4 className="text-[22px] font-bold text-gray-800">Settings</h4>
        <p className="text-sm text-gray-500 mt-0.5">Manage users, commission rates, and company details.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200
              ${activeTab === tab.id ? 'text-white shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
            style={activeTab === tab.id ? { background: 'linear-gradient(195deg, #42424a, #191919)' } : undefined}>
            <tab.icon size={15} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* User Management */}
      {activeTab === 'users' && (
        <div className="mat-card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h6 className="text-base font-bold text-gray-800">Team Members</h6>
            <button onClick={() => { setEditingUser(null); setForm({ name: '', email: '', password: '', role: 'AGENT' }); setShowModal(true); }}
              className="flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-lg transition-colors shadow-md"
              style={{ background: GRADIENTS.blue }}>
              <Plus size={15} /> Add User
            </button>
          </div>
          {loading ? <SkeletonTable rows={5} cols={5} /> : users.length === 0 ? <EmptyState icon={Users} title="No users found" description="Add your first team member." /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-100">
                  {['Name','Email','Role','Joined','Actions'].map(h => (
                    <th key={h} className={`text-[10px] text-gray-400 uppercase tracking-wider px-6 py-3 font-semibold ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: GRADIENTS.blue }}>
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-gray-700 text-[13px]">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-gray-500 text-[13px]">{u.email}</td>
                      <td className="px-6 py-3.5">
                        <span className={`text-[10px] px-2.5 py-1 rounded-md font-semibold ${ROLE_BADGE[u.role] || 'bg-gray-100 text-gray-600'}`}>
                          {u.role === 'ADMIN' && <Shield size={10} className="inline mr-1" />}
                          {u.role === 'MANAGER' && <UserCheck size={10} className="inline mr-1" />}
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => openEditModal(u)} className="p-1.5 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"><Pencil size={14} /></button>
                          <button onClick={() => setDeleteTarget(u.id)} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Commission Rates */}
      {activeTab === 'commission' && (
        <div className="mat-card p-6 space-y-6">
          <h6 className="text-base font-bold text-gray-800">Default Commission Rates (%)</h6>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {Object.entries(commissionDefaults).map(([key, val]) => (
              <div key={key}>
                <label className="block text-xs text-gray-400 mb-1.5 capitalize font-medium">{key} Properties</label>
                <div className="relative">
                  <input type="number" step="0.1" value={val} onChange={(e) => setCommissionDefaults(prev => ({ ...prev, [key]: e.target.value }))}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-200 outline-none transition-all" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => toast.success('Commission rates saved!')}
            className="px-5 py-2.5 text-white text-sm font-medium rounded-lg transition-colors shadow-md"
            style={{ background: GRADIENTS.green }}>Save Changes</button>
        </div>
      )}

      {/* Company Profile */}
      {activeTab === 'company' && (
        <div className="mat-card p-6 space-y-6">
          <h6 className="text-base font-bold text-gray-800">Company Profile</h6>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {Object.entries(companyProfile).map(([key, val]) => (
              <div key={key}>
                <label className="block text-xs text-gray-400 mb-1.5 capitalize font-medium">{key === 'gst' ? 'GST No.' : key}</label>
                <input type="text" value={val} onChange={(e) => setCompanyProfile(prev => ({ ...prev, [key]: e.target.value }))}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-200 outline-none transition-all" />
              </div>
            ))}
          </div>
          <button onClick={() => toast.success('Company profile saved!')}
            className="px-5 py-2.5 text-white text-sm font-medium rounded-lg transition-colors shadow-md"
            style={{ background: GRADIENTS.blue }}>Save Profile</button>
        </div>
      )}

      {/* User Form Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6 space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">{editingUser ? 'Edit User' : 'Add New User'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              {[{ label: 'Name', key: 'name', type: 'text' }, { label: 'Email', key: 'email', type: 'email' }].map(f => (
                <div key={f.key}><label className="block text-xs text-gray-400 mb-1 font-medium">{f.label}</label>
                  <input type={f.type} value={(form as any)[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all" /></div>
              ))}
              {!editingUser && (
                <div><label className="block text-xs text-gray-400 mb-1 font-medium">Password</label>
                  <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all" /></div>
              )}
              <div><label className="block text-xs text-gray-400 mb-1 font-medium">Role</label>
                <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all">
                  <option value="AGENT">Agent</option><option value="MANAGER">Manager</option><option value="ADMIN">Admin</option>
                </select></div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg">Cancel</button>
              <button onClick={handleSaveUser} className="px-4 py-2 text-sm font-medium text-white rounded-lg shadow-md" style={{ background: GRADIENTS.blue }}>
                {editingUser ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog open={!!deleteTarget} title="Delete User" message="This action cannot be undone. Are you sure?" confirmLabel="Delete" onConfirm={handleDeleteUser} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
