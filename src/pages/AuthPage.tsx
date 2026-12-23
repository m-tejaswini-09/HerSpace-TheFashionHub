import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type { User } from '../types';

export const AuthPage: React.FC = () => {
  const { route, navigate, setSession, notify } = useStore();
  const initialMode = route.page === 'auth' ? route.mode || 'login' : 'login';
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'admin-setup'>(initialMode);
  const [adminBootstrapOpen, setAdminBootstrapOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [sandboxTokenNote, setSandboxTokenNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest<{ bootstrapAvailable: boolean }>('/auth/admin-status')
      .then((res) => setAdminBootstrapOpen(res.bootstrapAvailable))
      .catch(() => {});
  }, []);

  const returnTo = route.page === 'auth' ? route.returnTo : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await apiRequest<{ token: string; user: User }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        await setSession(res.token, res.user);
        notify(`Welcome back, ${res.user.fullName.split(' ')[0]}.`);
        navigate(returnTo || (res.user.role === 'ADMIN' ? { page: 'admin' } : { page: 'home' }));
      } else if (mode === 'register') {
        const res = await apiRequest<{ token: string; user: User }>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ fullName, email, phone, password }),
        });
        await setSession(res.token, res.user);
        notify('Welcome to HerSpace. Rose Membership is now active.');
        navigate(returnTo || { page: 'profile', tab: 'profile' });
      } else if (mode === 'admin-setup') {
        const res = await apiRequest<{ token: string; user: User }>('/auth/bootstrap-admin', {
          method: 'POST',
          body: JSON.stringify({ fullName, email, password }),
        });
        await setSession(res.token, res.user);
        setAdminBootstrapOpen(false);
        notify('Administrator account claimed and secured.');
        navigate({ page: 'admin' });
      } else if (mode === 'forgot') {
        if (!sandboxTokenNote) {
          const res = await apiRequest<{ message: string; sandboxResetToken?: string }>('/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email }),
          });
          notify(res.message, 'info');
          if (res.sandboxResetToken) {
            setSandboxTokenNote(res.sandboxResetToken);
            setResetToken(res.sandboxResetToken);
          }
        } else {
          const res = await apiRequest<{ message: string }>('/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ token: resetToken, newPassword }),
          });
          notify(res.message);
          setMode('login');
          setSandboxTokenNote('');
        }
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Request failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[460px] mx-auto px-4 py-10 space-y-6">
      <BackButton label="Back" currentPageLabel="Account" />
      <div className="text-center space-y-2">
        <p className="text-xs font-medium text-[#B78478]">HerSpace Account</p>
        <h1 className="font-serif text-4xl font-semibold text-[#231C1E]">
          {mode === 'login' && 'Sign In'}
          {mode === 'register' && 'Create Account'}
          {mode === 'forgot' && 'Reset Password'}
          {mode === 'admin-setup' && 'Claim First Admin Account'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E8E1DC] p-7 space-y-4">
        {(mode === 'register' || mode === 'admin-setup') && (
          <div>
            <label className="block text-xs font-medium text-[#231C1E] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#231C1E] mb-1">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3 py-2.5 border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
          />
        </div>

        {mode === 'register' && (
          <div>
            <label className="block text-xs font-medium text-[#231C1E] mb-1">Phone (optional)</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
            />
          </div>
        )}

        {mode !== 'forgot' && (
          <div>
            <label className="block text-xs font-medium text-[#231C1E] mb-1">
              Password {mode === 'admin-setup' ? '(min 8 characters)' : ''}
            </label>
            <input
              type="password"
              required
              minLength={mode === 'admin-setup' ? 8 : 6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
            />
          </div>
        )}

        {mode === 'forgot' && sandboxTokenNote && (
          <>
            <p className="text-xs text-[#5C5053] bg-[#F4F0ED] p-3">
              Sandbox preview reset token generated automatically. Enter a new password below.
            </p>
            <div>
              <label className="block text-xs font-medium text-[#231C1E] mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D] disabled:bg-[#D4C9C2] transition-colors"
        >
          {submitting
            ? 'Please wait...'
            : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
                ? 'Join HerSpace'
                : mode === 'admin-setup'
                  ? 'Set Admin Password & Sign In'
                  : sandboxTokenNote
                    ? 'Update Password'
                    : 'Request Reset Link'}
        </button>

        <div className="pt-3 border-t border-[#E8E1DC] flex flex-wrap justify-between gap-2 text-xs text-[#5C5053]">
          {mode !== 'login' ? (
            <button type="button" onClick={() => setMode('login')} className="hover:text-[#6B243B]">Back to Sign In</button>
          ) : (
            <button type="button" onClick={() => setMode('register')} className="hover:text-[#6B243B]">Create an account</button>
          )}
          {mode === 'login' && (
            <button type="button" onClick={() => setMode('forgot')} className="hover:text-[#6B243B]">Forgot password?</button>
          )}
        </div>
      </form>

      {adminBootstrapOpen && mode !== 'admin-setup' && (
        <div className="bg-[#F3F0F7] border border-[#E8E1DC] p-4 text-center space-y-2">
          <p className="text-xs text-[#5C5053]">First-time store owner setup is available until claimed.</p>
          <button
            type="button"
            onClick={() => setMode('admin-setup')}
            className="text-xs font-medium text-[#6B243B] hover:underline"
          >
            Claim Administrator Account
          </button>
        </div>
      )}
    </div>
  );
};
