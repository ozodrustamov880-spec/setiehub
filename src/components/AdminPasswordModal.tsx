import React, { useState } from 'react';
import { api } from '../api';
import { UserProfile } from '../types';
import { ShieldAlert, KeyRound, Lock, X, Loader2 } from 'lucide-react';

interface AdminPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile, token: string) => void;
}

export const AdminPasswordModal: React.FC<AdminPasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.login('ozodrustamov880@gmail.com', password);
      if (!res.success || !res.user || !res.token) {
        throw new Error(res.error || "Admin paroli noto'g'ri!");
      }

      localStorage.setItem('sitehub_token', res.token);
      localStorage.setItem('sitehub_current_user', JSON.stringify(res.user));
      localStorage.setItem('sitehub_admin_unlocked', 'true');
      setPassword('');
      onSuccess(res.user, res.token);
    } catch (err: any) {
      setError(err.message || 'Parol tasdiqlanmadi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-sm bg-white dark:bg-[#131b2e] border border-amber-300 dark:border-amber-500/40 rounded-3xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => {
            setPassword('');
            setError('');
            onClose();
          }}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-2.5">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Admin Paneliga Kirish</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Davom etish uchun maxfiy admin parolini kiriting
          </p>
        </div>

        {error && (
          <div className="mb-4 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Maxfiy Parol:
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-500" />
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Parolni kiriting..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-amber-300 dark:border-amber-500/40 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>Panelni Ochish</span>
          </button>
        </form>
      </div>
    </div>
  );
};
