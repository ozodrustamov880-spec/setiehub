import React, { useState } from 'react';
import { api } from '../api';
import { UserProfile } from '../types';
import {
  Lock,
  Mail,
  User,
  Phone,
  ArrowRight,
  AlertCircle,
  Loader2,
  Code2,
  ShoppingBag,
  ShieldCheck,
  Zap,
  Globe2
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onLoginSuccess: (user: UserProfile, token: string) => void;
  onClose?: () => void;
  isMandatory?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onLoginSuccess,
  onClose,
  isMandatory = false
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState<'client' | 'developer'>('client');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.login(email.trim(), password);
      if (!res.success) {
        throw new Error(res.error || "Email yoki parol noto'g'ri.");
      }
      onLoginSuccess(res.user, res.token);
    } catch (err: any) {
      setError(err.message || 'Kirishda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (password.length < 6) {
        throw new Error("Parol kamida 6 ta belgidan iborat bo'lishi kerak.");
      }

      const res = await api.register({
        email: email.trim(),
        password,
        full_name: fullName.trim(),
        role: selectedRole,
        phone: phone.trim()
      });

      if (!res.success) {
        throw new Error(res.error || "Ro'yxatdan o'tishda xatolik");
      }

      onLoginSuccess(res.user, res.token);
    } catch (err: any) {
      setError(err.message || "Ro'yxatdan o'tishda xatolik");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 sm:my-auto max-h-[94vh] overflow-y-auto">
        {/* Left Gradient Brand Panel (Desktop) */}
        <div className="hidden md:flex md:col-span-5 sitehub-gradient p-9 text-white flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center font-extrabold text-lg text-white border border-white/30">
                S
              </div>
              <span className="font-extrabold text-xl tracking-tight">SiteHub</span>
            </div>

            <h2 className="mt-8 text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">
              Tayyor web-saytlar ekotizimiga xush kelibsiz
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-white/85 leading-relaxed">
              Platformadan xavfsiz foydalanish, sayt sotib olish yoki o‘z loyihalaringizni joylashtirish
              uchun hisobingizga kiring.
            </p>
          </div>

          <div className="mt-8 space-y-3 text-xs text-white/90">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Escrow kafolati bilan xavfsiz xarid</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Zap className="w-4 h-4 shrink-0" />
              <span>Click, Payme va Visa orqali tezkor to‘lov</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Globe2 className="w-4 h-4 shrink-0" />
              <span>.UZ domen ulash va 24 soatda ishga tushirish</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-5 sm:p-8 flex flex-col justify-center">
          {/* Compact Mobile Header */}
          <div className="flex md:hidden items-center gap-2.5 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl sitehub-logo-badge flex items-center justify-center font-extrabold text-sm text-white">
              S
            </div>
            <div>
              <span className="font-extrabold text-base text-slate-900 dark:text-white">
                Site<span className="text-indigo-600 dark:text-indigo-400">Hub</span>
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Tayyor web-saytlar marketplace</p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4 sm:mb-5">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {mode === 'login' ? 'Hisobga kirish' : "Ro'yxatdan o'tish"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isMandatory
                  ? "Davom etish uchun ro'yxatdan o'ting yoki tizimga kiring"
                  : 'SiteHub shaxsiy kabinet'}
              </p>
            </div>
            {!isMandatory && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white px-2.5 py-1 rounded-lg"
              >
                Yopish
              </button>
            )}
          </div>

          {/* Mode Tabs */}
          <div className="flex rounded-xl bg-slate-100 dark:bg-[#0a0f1e] p-1 border border-slate-200 dark:border-slate-800 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white dark:bg-[#131b2e] text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Kirish
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-white dark:bg-[#131b2e] text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Ro'yxatdan o'tish
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* LOGIN */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email manzil
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nomingiz@misol.uz"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Parol
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl sitehub-gradient text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Hisobga Kirish</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mb-2 text-center">
                  Namuna hisoblar bilan tezkor sinash:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('otabek@client.uz');
                      setPassword('admin123');
                    }}
                    className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                  >
                    🛍️ Mijoz (Otabek)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('azizbek@sitehub.uz');
                      setPassword('admin123');
                    }}
                    className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                  >
                    💻 Dasturchi (Azizbek)
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* REGISTER */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Ism va familiyangiz
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ali Valiyev"
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ali@kompaniya.uz"
                      className="w-full pl-10 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Telefon
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="w-full pl-10 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Parol yarating
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Kamida 6 ta belgi"
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Platformadagi rolingiz
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('client')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedRole === 'client'
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#0a0f1e] border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mb-1" />
                    <div className="text-xs font-bold">Mijoz (Xaridor)</div>
                    <div className="text-[11px] opacity-75">Sayt sotib olish uchun</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('developer')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedRole === 'developer'
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-500 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#0a0f1e] border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Code2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mb-1" />
                    <div className="text-xs font-bold">Dasturchi</div>
                    <div className="text-[11px] opacity-75">Sayt sotish va daromad</div>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl sitehub-gradient text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Ro'yxatdan O'tish</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
