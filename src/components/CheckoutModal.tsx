import React, { useState, useEffect } from 'react';
import { ProjectItem } from '../types';
import { api } from '../api';
import {
  X,
  CheckCircle2,
  Globe2,
  ShieldCheck,
  Lock,
  ArrowRight,
  Loader2
} from 'lucide-react';

interface CheckoutModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSuccess: (orderNumber: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  project,
  onClose,
  onSuccess
}) => {
  const [includeDomain, setIncludeDomain] = useState<boolean>(true);
  const [domainName, setDomainName] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'click' | 'payme' | 'visa'>('click');
  const [customerNote, setCustomerNote] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [orderComplete, setOrderComplete] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      setDomainName(`${project.slug}.uz`);
      setOrderComplete(null);
      setError('');
    }
  }, [project]);

  if (!project) return null;

  const domainPrice = includeDomain ? 120000 : 0;
  const platformFee = 10000;
  const totalPrice = project.price + domainPrice + platformFee;

  const handleCheckout = async () => {
    try {
      setLoading(true);
      setError('');

      const orderRes = await api.createOrder({
        site_id: project.id,
        payment_method: paymentMethod,
        domain_name: includeDomain ? domainName : undefined,
        customer_note: customerNote
      });

      if (!orderRes.success) {
        throw new Error(orderRes.error || 'Buyurtma yaratishda xatolik');
      }

      const orderNumber = orderRes.order.order_number;

      const payRes = await api.verifyPayment(orderRes.order.id, paymentMethod);
      if (!payRes.success) {
        throw new Error(payRes.error || "To'lovni qayta ishlashda xatolik");
      }

      setOrderComplete(orderNumber);
      onSuccess(orderNumber);
    } catch (err: any) {
      setError(err.message || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {orderComplete ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mx-auto border border-emerald-200 dark:border-emerald-500/30">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">To'lov Muvaffaqiyatli!</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Buyurtma raqamingiz:{' '}
              <strong className="text-indigo-600 dark:text-indigo-400 font-mono text-base">{orderComplete}</strong>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
              Buyurtmangiz dasturchiga jo'natildi. Xaridlaringiz bo'limida buyurtma jarayonini kuzatishingiz mumkin.
            </p>
            <div className="pt-4">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl sitehub-gradient text-white font-bold text-sm shadow-md transition-all"
              >
                Buyurtmalarimga o'tish
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Xavfsiz Xarid va Kafolat</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Buyurtmani Rasmiylashtirish</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{project.title}</p>

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs">
                {error}
              </div>
            )}

            {/* Domain Configuration */}
            <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-800 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDomain}
                  onChange={(e) => setIncludeDomain(e.target.checked)}
                  className="mt-1 w-4 h-4 text-indigo-600 rounded border-slate-300 dark:border-slate-700"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Globe2 className="w-3.5 h-3.5 text-indigo-500" />
                    <span>.UZ Domen sotib olish va ulash (+120,000 so'm)</span>
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Saytingiz uchun rasmiy .uz domen ro'yxatdan o'tkazilib, serverga ulab beriladi.
                  </p>
                </div>
              </label>

              {includeDomain && (
                <div className="pt-1">
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Istalgan domen nomingiz:
                  </div>
                  <input
                    type="text"
                    value={domainName}
                    onChange={(e) => setDomainName(e.target.value)}
                    placeholder="masalan: brendingiz.uz"
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}
            </div>

            {/* Note to developer */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Dasturchiga izoh yoki talablar (ixtiyoriy):
              </label>
              <textarea
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                rows={2}
                placeholder="Logotip rangi, aloqa raqamlari yoki qo'shimcha istaklar..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Payment Method Selector */}
            <div className="mt-5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                To'lov Tizimini Tanlang:
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'click', title: 'CLICK', sub: 'Uzcard / Humo', accent: 'text-sky-600 dark:text-sky-400' },
                  { id: 'payme', title: 'PAYME', sub: '0% komissiya', accent: 'text-teal-600 dark:text-teal-400' },
                  { id: 'visa', title: 'VISA', sub: 'Mastercard', accent: 'text-amber-600 dark:text-amber-400' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as 'click' | 'payme' | 'visa')}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      paymentMethod === m.id
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-500 text-slate-900 dark:text-white font-bold ring-1 ring-indigo-500'
                        : 'bg-slate-50 dark:bg-[#0a0f1e] border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <div className={`text-sm font-black ${m.accent}`}>{m.title}</div>
                    <div className="text-[10px] mt-0.5">{m.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="mt-6 p-4 rounded-2xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-800 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Sayt narxi:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{project.price.toLocaleString()} so'm</span>
              </div>
              {includeDomain && (
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>.UZ Domen va DNS sozlash:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">120,000 so'm</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Platforma xizmat haqi:</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  {platformFee.toLocaleString()} so'm
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-extrabold text-slate-900 dark:text-white">
                <span>Jami to'lov:</span>
                <span className="text-base text-indigo-600 dark:text-indigo-400 font-mono">
                  {totalPrice.toLocaleString()} so'm
                </span>
              </div>
            </div>

            {/* Submit */}
            <div className="mt-6">
              <button
                type="button"
                onClick={handleCheckout}
                disabled={loading}
                className="w-full py-3.5 rounded-xl sitehub-gradient text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>To'lov qayta ishlanmoqda...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span className="tabular-nums">To'lovni Tasdiqlash ({totalPrice.toLocaleString()} so'm)</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>
              <p className="text-center text-[11px] text-slate-400 mt-2">
                Xavfsiz to‘lov gateway orqali himoyalangan.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
