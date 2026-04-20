import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/axios';
import { Building2, Loader2, Mail, Lock } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, redirect
  React.useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'MANAGER') navigate('/manager');
      else navigate('/agent');
    }
  }, [isAuthenticated, user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data, data.accessToken);

      switch (data.role) {
        case 'ADMIN': navigate('/admin'); break;
        case 'MANAGER': navigate('/manager'); break;
        case 'AGENT': navigate('/agent'); break;
        default: navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f2f5] px-4">
      {/* Background gradient circles */}
      <div className="fixed top-0 left-0 w-full h-[40vh] z-0 overflow-hidden"
           style={{ background: 'linear-gradient(195deg, #5b73e8, #3553d1)' }}>
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/10" />
        <div className="absolute top-10 left-10 w-40 h-40 rounded-full bg-white/5" />
      </div>

      <div className="relative z-10 w-full max-w-md -mt-20">
        {/* Logo header */}
        <div className="text-center mb-6 pt-[15vh]">
          <div className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg"
                 style={{ background: 'linear-gradient(195deg, #5b73e8, #3553d1)' }}>
              <Building2 size={22} />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">PropCRM</h1>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          {/* Card Header with gradient */}
          <div className="mx-4 -mt-6 rounded-xl px-6 py-5 text-center shadow-lg"
               style={{ background: 'linear-gradient(195deg, #42424a, #191919)' }}>
            <h2 className="text-xl font-bold text-white">Sign In</h2>
            <p className="text-white/60 text-sm mt-1">Enter your credentials to continue</p>
          </div>

          {/* Form */}
          <div className="p-6 pt-8">
            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg text-center">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wider">Email address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    placeholder="name@propcrm.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs text-gray-400 font-medium uppercase tracking-wider">Password</label>
                  <a href="#" className="text-xs text-blue-600 hover:text-blue-800 font-medium">Forgot?</a>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input type="checkbox" id="remember" className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <label htmlFor="remember" className="text-sm text-gray-500">Remember me</label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 text-white text-sm font-semibold rounded-lg shadow-lg transition-all hover:shadow-xl disabled:opacity-70 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(195deg, #5b73e8, #3553d1)' }}
              >
                {isLoading && <Loader2 size={16} className="animate-spin" />}
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-6">
              Demo: <span className="text-gray-600 font-medium">admin@propcrm.in</span> / <span className="text-gray-600 font-medium">password123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
