import React, { useState, useEffect } from 'react';
import { UserProfile, MessageItem } from '../types';
import { api } from '../api';
import { X, Send, MessageSquare, Loader2 } from 'lucide-react';

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  initialRecipientId?: string;
  initialOrderId?: string;
}

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  isOpen,
  onClose,
  currentUser,
  initialRecipientId,
  initialOrderId
}) => {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const recipientId =
    initialRecipientId ||
    (currentUser.role === 'developer'
      ? '00000000-0000-0000-0000-000000000005'
      : '00000000-0000-0000-0000-000000000002');

  useEffect(() => {
    if (!isOpen) return;
    const loadChat = async () => {
      try {
        const res = await api.getMessages(initialOrderId, recipientId);
        if (res.success && res.messages) {
          setMessages(res.messages);
        }
      } catch (err) {
        console.error('Chat load error:', err);
      }
    };
    loadChat();
    const interval = setInterval(loadChat, 4000);
    return () => clearInterval(interval);
  }, [isOpen, recipientId, initialOrderId]);

  if (!isOpen) return null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText.trim();
    setInputText('');
    setErrorMsg('');

    try {
      setLoading(true);
      const res = await api.sendMessage({
        recipient_id: recipientId,
        order_id: initialOrderId,
        message: text
      });

      if (res.success && res.message) {
        setMessages((prev) => [...prev, res.message]);
      } else {
        setErrorMsg(res.error || 'Xabar yuborishda xatolik');
      }
    } catch {
      setErrorMsg('Xabar yuborishda xatolik');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-white dark:bg-[#131b2e] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-[#0f172a]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl sitehub-gradient flex items-center justify-center text-white">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Jonli Muloqot</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Dasturchi va mijoz o'rtasida aloqa
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-white dark:bg-[#131b2e]">
        {errorMsg && (
          <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs text-center">
            {errorMsg}
          </div>
        )}
        {messages.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Hozircha xabarlar yo'q. Birinchi bo'lib yozing!
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.sender_id === currentUser.id;
            return (
              <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <span className="text-[10px] text-slate-400 mb-0.5 px-1 font-medium">
                  {m.sender_name} ({m.sender_role})
                </span>
                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                    isMe
                      ? 'sitehub-gradient text-white rounded-br-none shadow-sm'
                      : 'bg-slate-100 dark:bg-[#0a0f1e] text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {m.message}
                </div>
                <span className="text-[9px] text-slate-400 mt-0.5 px-1 font-mono">
                  {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Input Field */}
      <form
        onSubmit={handleSendMessage}
        className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] flex gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Xabaringizni yozing..."
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !inputText.trim()}
          className="px-3.5 py-2.5 rounded-xl sitehub-gradient text-white text-xs font-bold disabled:opacity-50 transition-colors flex items-center justify-center"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
};
