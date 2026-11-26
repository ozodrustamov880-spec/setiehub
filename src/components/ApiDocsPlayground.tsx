import React, { useState } from 'react';
import {
  Terminal,
  Play,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  Loader2
} from 'lucide-react';

interface EndpointDef {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  category: string;
  description: string;
  authRequired: boolean;
  sampleBody?: any;
}

const ENDPOINTS: EndpointDef[] = [
  {
    method: 'GET',
    path: '/api/health',
    category: 'System',
    description: "Server holati, versiya va ulangan to'lov tizimlarini tekshirish",
    authRequired: false
  },
  {
    method: 'GET',
    path: '/api/projects',
    category: 'Projects',
    description: "Barcha tasdiqlangan saytlar ro'yxatini olish",
    authRequired: false
  },
  {
    method: 'GET',
    path: '/api/developers',
    category: 'Developers',
    description: "Platformadagi barcha faol dasturchilar ro'yxati",
    authRequired: false
  },
  {
    method: 'GET',
    path: '/api/categories',
    category: 'Categories',
    description: "Platformadagi barcha sayt kategoriyalari ro'yxati",
    authRequired: false
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    category: 'Auth',
    description: 'Tizimga kirish va JWT bearer token olish',
    authRequired: false,
    sampleBody: {
      email: 'otabek@client.uz',
      password: 'admin123'
    }
  },
  {
    method: 'GET',
    path: '/api/auth/me',
    category: 'Auth',
    description: "Joriy avtorizatsiyadan o'tgan foydalanuvchi ma'lumotlarini olish",
    authRequired: true
  },
  {
    method: 'POST',
    path: '/api/orders',
    category: 'Orders',
    description: 'Yangi sayt xaridi uchun buyurtma yaratish',
    authRequired: true,
    sampleBody: {
      site_id: 'site-001',
      payment_method: 'click',
      domain_name: 'testrestoran.uz',
      customer_note: 'Tezroq topshirish iltimos'
    }
  },
  {
    method: 'POST',
    path: '/api/payments/verify',
    category: 'Payments',
    description: "To'lovni tasdiqlash va buyurtma holatini yangilash",
    authRequired: true,
    sampleBody: {
      order_id: 'ord-101',
      provider: 'click'
    }
  },
  {
    method: 'GET',
    path: '/api/admin/stats',
    category: 'Admin',
    description: "Super Admin umumiy tahliliy ko'rsatkichlari",
    authRequired: true
  },
  {
    method: 'GET',
    path: '/api/settings',
    category: 'Settings',
    description: 'Platformaning umumiy ochiq sozlamalari',
    authRequired: false
  }
];

export const ApiDocsPlayground: React.FC = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointDef>(ENDPOINTS[0]);
  const [requestBody, setRequestBody] = useState<string>(
    ENDPOINTS[0].sampleBody ? JSON.stringify(ENDPOINTS[0].sampleBody, null, 2) : ''
  );
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseData, setResponseData] = useState<any>(null);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [jsonError, setJsonError] = useState<string>('');

  const handleSelectEndpoint = (ep: EndpointDef) => {
    setSelectedEndpoint(ep);
    setRequestBody(ep.sampleBody ? JSON.stringify(ep.sampleBody, null, 2) : '');
    setResponseData(null);
    setResponseStatus(null);
    setJsonError('');
  };

  const executeRequest = async () => {
    try {
      setLoading(true);
      setJsonError('');
      const startTime = performance.now();

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      if (selectedEndpoint.authRequired) {
        const token = localStorage.getItem('sitehub_token');
        if (token) headers['Authorization'] = `Bearer ${token}`;
      }

      const options: RequestInit = { method: selectedEndpoint.method, headers };

      if (selectedEndpoint.method !== 'GET' && requestBody.trim()) {
        try {
          options.body = JSON.stringify(JSON.parse(requestBody));
        } catch {
          setJsonError("JSON formati noto'g'ri!");
          setLoading(false);
          return;
        }
      }

      const res = await fetch(selectedEndpoint.path, options);
      const endTime = performance.now();
      setResponseTime(Math.round(endTime - startTime));
      setResponseStatus(res.status);

      const json = await res.json().catch(() => ({ message: 'No JSON body returned' }));
      setResponseData(json);
    } catch (err: any) {
      setResponseStatus(500);
      setResponseData({ error: err.message || 'Tarmoq xatosi' });
    } finally {
      setLoading(false);
    }
  };

  const copyCurl = () => {
    const token = localStorage.getItem('sitehub_token');
    const authH = selectedEndpoint.authRequired && token ? ` -H "Authorization: Bearer ${token}"` : '';
    const bodyArg =
      selectedEndpoint.method !== 'GET' && requestBody.trim()
        ? ` -d '${requestBody.replace(/\n/g, '')}'`
        : '';
    const curl = `curl -X ${selectedEndpoint.method} "${window.location.origin}${selectedEndpoint.path}" -H "Content-Type: application/json"${authH}${bodyArg}`;
    navigator.clipboard.writeText(curl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 py-6 pb-16">
      <div className="p-6 rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Interaktiv REST API Playground
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            SiteHub backendining barcha endpointlarini real vaqt rejimida brauzerdan turib test qiling.
          </p>
        </div>

        <button
          type="button"
          onClick={copyCurl}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          <span>cURL Nusxalash</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-3xl p-4 space-y-2 max-h-[680px] overflow-y-auto">
          <div className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 px-2 py-1 tracking-wider">
            Mavjud REST Endpointlar ({ENDPOINTS.length})
          </div>

          {ENDPOINTS.map((ep, idx) => {
            const isSelected = selectedEndpoint.path === ep.path && selectedEndpoint.method === ep.method;
            const methodColors: Record<string, string> = {
              GET: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10',
              POST: 'text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10',
              PUT: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10',
              PATCH: 'text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10',
              DELETE: 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10'
            };

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectEndpoint(ep)}
                className={`w-full text-left p-3 rounded-2xl transition-all border ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-500/60'
                    : 'bg-slate-50 dark:bg-[#0a0f1e] border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${methodColors[ep.method]}`}>
                      {ep.method}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-900 dark:text-white truncate">
                      {ep.path}
                    </span>
                  </div>
                  {ep.authRequired && (
                    <span title="JWT Token talab qilinadi" className="shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-1">{ep.description}</p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg sitehub-gradient text-white">
                  {selectedEndpoint.method}
                </span>
                <span className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                  {selectedEndpoint.path}
                </span>
              </div>

              <button
                type="button"
                onClick={executeRequest}
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>So'rov Yuborish</span>
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">{selectedEndpoint.description}</p>

            {jsonError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs">
                {jsonError}
              </div>
            )}

            {selectedEndpoint.method !== 'GET' && (
              <div>
                <label className="block text-xs font-mono text-slate-500 dark:text-slate-400 mb-1.5">
                  Request JSON Body:
                </label>
                <textarea
                  rows={6}
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="w-full p-3 rounded-2xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-wider">
                Server Javobi (Response)
              </span>

              {responseStatus !== null && (
                <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                  <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span>{responseTime}ms</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-bold ${
                      responseStatus < 300
                        ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    HTTP {responseStatus}
                  </span>
                </div>
              )}
            </div>

            {responseData === null ? (
              <div className="text-center py-10 text-slate-400 text-xs font-mono">
                "So'rov Yuborish" tugmasini bosing va natijani ko'ring.
              </div>
            ) : (
              <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-indigo-300 font-mono text-xs overflow-x-auto max-h-96">
                {JSON.stringify(responseData, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
