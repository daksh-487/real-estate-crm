import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';

export default function ManagerPanel() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex justify-between items-center border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold">Manager Panel</h1>
            <p className="text-slate-400 mt-1">Welcome back, {user?.name}</p>
          </div>
          <Button onClick={logout} variant="secondary">Logout</Button>
        </header>
        {/* Placeholder for manager content */}
      </div>
    </div>
  );
}
