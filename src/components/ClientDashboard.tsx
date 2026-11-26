import React, { useState } from 'react';
import { OrderItem, UserProfile } from '../types';
import { api } from '../api';
import {
  Package,
  Clock,
  CheckCircle2,
  MessageSquare,
  Globe,
  Star,
  X
} from 'lucide-react';

interface ClientDashboardProps {
  currentUser: UserProfile;
  orders: OrderItem[];
  onOpenChat: (order: OrderItem) => void;
  onRefreshOrders: () => void;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({
  currentUser,
  orders,
  onOpenChat,
  onRefreshOrders
}) => {
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [confirmDeliveryId, setConfirmDeliveryId] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewLoading, setReviewLoading] = useState<boolean>(false);
  const [reviewSuccess, setReviewSuccess] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const myOrders = orders.filter(
    (o) => o.customer_id === currentUser.id || currentUser.role === 'admin'
  );

  const handleConfirmDelivery = async (orderId: string) => {
    try {
      await api.updateOrderStatus(orderId, 'DELIVERED');
      setConfirmDeliveryId(null);
      setStatusMsg("Buyurtma muvaffaqiyatli qabul qilindi!");
      onRefreshOrders();
    } catch (err: any) {
      setStatusMsg(err.message || 'Xatolik');
    }
  };

  const handleSendReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      setReviewLoading(true);
      await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('sitehub_token')}`
        },
        body: JSON.stringify({
          project_id: selectedOrder.site_id,
          order_id: selectedOrder.id,
          rating,
          comment: reviewComment
        })
      });
      setReviewSuccess(true);
      setTimeout(() => {
        setShowReviewModal(false);
        setReviewSuccess(false);
        setReviewComment('');
      }, 1500);
    } catch (err: any) {
      setStatusMsg(err.message || 'Sharh yuborishda xatolik');
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 py-4 sm:py-6 pb-8 sm:pb-16">
      {/* Header */}
      <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Mening Xaridlarim & Buyurtmalar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Sotib olingan web-saytlaringiz ro'yxati, domen sozlash jarayoni va dasturchi bilan aloqa.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-800 text-xs tabular-nums">
          <span className="text-slate-500 dark:text-slate-400">Jami xaridlar:</span>
          <span className="font-bold text-slate-900 dark:text-white font-mono">{myOrders.length} ta</span>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center justify-between">
          <span>{statusMsg}</span>
          <button type="button" onClick={() => setStatusMsg('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Orders List */}
      {myOrders.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 dark:bg-[#131b2e] rounded-3xl border border-slate-200 dark:border-slate-800">
          <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Sizda hali xaridlar mavjud emas</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Marketplacedan o'zingizga ma'qul kelgan tayyor saytni tanlang va 24 soatda biznesingizni boshlang.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((ord) => {
            const isDelivered = ord.status === 'DELIVERED' || ord.status === 'COMPLETED';
            return (
              <div
                key={ord.id}
                className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 hover:border-indigo-400/50 transition-all space-y-3.5 sm:space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-1 rounded-lg">
                      {ord.order_number}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {new Date(ord.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs tabular-nums">
                    <span
                      className={`font-bold flex items-center gap-1.5 ${
                        isDelivered ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {isDelivered ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      <span>{ord.status}</span>
                    </span>

                    <span className="font-mono font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-[#0a0f1e] px-3 py-1 rounded-lg">
                      {ord.total.toLocaleString('uz-UZ')} so'm
                    </span>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{ord.site_title}</h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                      <span>
                        Dasturchi: <strong className="text-slate-800 dark:text-slate-200">{ord.developer_name}</strong>
                      </span>
                      <span>·</span>
                      <span>
                        To'lov: <strong className="text-indigo-600 dark:text-indigo-400 uppercase">{ord.payment_method}</strong>{' '}
                        ({ord.payment_status})
                      </span>
                    </div>

                    {ord.domain_name && (
                      <div className="mt-2.5 inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-800 text-xs">
                        <Globe className="w-3.5 h-3.5 text-indigo-500" />
                        <span className="text-slate-500 dark:text-slate-400">Domen:</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">{ord.domain_name}</span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                          DNS Ulangan
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenChat(ord)}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Dasturchi bilan Chat</span>
                    </button>

                    {!isDelivered ? (
                      confirmDeliveryId === ord.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelivery(ord.id)}
                            className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                          >
                            Ha, Qabul qildim
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeliveryId(null)}
                            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs"
                          >
                            Bekor
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeliveryId(ord.id)}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Saytni Qabul Qilish</span>
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(ord);
                          setShowReviewModal(true);
                        }}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-semibold border border-amber-200 dark:border-amber-500/30 transition-colors"
                      >
                        <Star className="w-3.5 h-3.5" />
                        <span>Baholash (Sharh)</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Sharh va Reyting Qoldirish</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{selectedOrder.site_title}</p>

            {reviewSuccess ? (
              <div className="text-center py-6 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                Rahmat! Sharhingiz muvaffaqiyatli saqlandi.
              </div>
            ) : (
              <form onSubmit={handleSendReview} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Baholang (1-5 yulduz):
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className={`p-2 rounded-xl border ${
                          rating >= s
                            ? 'bg-amber-50 dark:bg-amber-500/20 border-amber-400 text-amber-500'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                        }`}
                      >
                        <Star className="w-5 h-5 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Fikringiz:
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Sayt sifati va dasturchi ishi haqida xulosangiz..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    disabled={reviewLoading}
                    className="px-5 py-2 rounded-xl sitehub-gradient text-white font-bold text-xs shadow-md"
                  >
                    {reviewLoading ? 'Yuborilmoqda...' : 'Yuborish'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
