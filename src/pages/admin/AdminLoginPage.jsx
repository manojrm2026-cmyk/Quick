import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../../components/common/Logo';

export function AdminLoginPage() {
  const { signIn, signOut, isAdmin, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await signIn({ email, password });
      if (res.profile?.role !== 'admin') {
        await signOut();
        setError(
          'Access denied: This account does not have Administrator privileges. Promote your account role to "admin" in Supabase profiles table.'
        );
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Admin sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  if (user && isAdmin) {
    navigate('/admin', { replace: true });
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-950 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-5 flex items-center justify-center gap-2 text-brand-800">
          <ShieldCheck className="h-5 w-5" />
          <h1 className="font-display text-xl font-extrabold">Admin Portal Login</h1>
        </div>
        <p className="mt-1 text-center text-xs text-slate-500">
          Authorized QUICK SUPERMARKET store administrators only
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-800 py-3 text-sm font-bold text-white hover:bg-brand-900 disabled:opacity-60"
          >
            {loading ? 'Verifying Admin...' : 'Login to Admin Dashboard'}
          </button>
        </form>

        <div className="mt-5 rounded-xl bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-600">
          <strong>First-time Admin Setup:</strong> Register a normal account first, then run in
          Supabase SQL Editor:
          <code className="mt-1 block rounded bg-slate-200/70 p-1.5 font-mono text-[10px] text-slate-800">
            update public.profiles set role = &apos;admin&apos; where email = &apos;your@email.com&apos;;
          </code>
        </div>

        <div className="mt-4 text-center">
          <Link to="/" className="text-xs font-semibold text-brand-700 hover:underline">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
