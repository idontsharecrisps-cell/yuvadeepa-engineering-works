import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
}

const QUICK_PROMPTS_EN = [
  'What services do you offer?',
  'Difference between SS 304 and SS 316?',
  'How do I request a quotation?',
  'How can I request a site visit?',
];

const QUICK_PROMPTS_TA = [
  'நீங்கள் என்ன சேவைகள் வழங்குகிறீர்கள்?',
  'SS 304 மற்றும் SS 316 வேறுபாடு என்ன?',
  'கொட்டேஷன் (Quotation) எப்படி கேட்பது?',
];

export function YuvaAssistWidget({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { isAdmin, getIdToken } = useAuth();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ta'>('en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Hello! I am Yuva Assist from YUVADEEPA ENGINEERING WORKS. Ask me about our 10 services (including railings, gates, and fabrication), stainless steel and glass comparisons, enquiries, or site visits.',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || loading) return;
    setInput('');
    const nextHistory = [...messages, { role: 'user' as const, text }];
    setMessages(nextHistory);
    setLoading(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const mode = isAdmin && window.location.hash.includes('admin') ? 'proprietor' : 'customer';
      if (mode === 'proprietor') {
        const tok = await getIdToken();
        if (tok) headers.Authorization = `Bearer ${tok}`;
      }
      const res = await fetch('/api/ai/yuva-assist', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: text,
          language,
          mode,
          history: nextHistory.slice(-8),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not get response');
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'Sorry, Yuva Assist is temporarily unavailable. You can reach us via Contact Us or Request a Quote.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-[340px] sm:w-[376px] h-[500px] max-h-[80vh] bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-ink-900 dark:bg-ink-950 text-white px-4 py-3 flex items-center justify-between gap-2 border-b border-ink-800">
            <div>
              <h3 className="font-display font-semibold text-sm leading-tight">Yuva Assist</h3>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-300">YUVADEEPA ENGINEERING WORKS</p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex bg-ink-800 rounded-md p-0.5 text-[11px]">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-0.5 rounded font-medium transition-colors ${
                    language === 'en' ? 'bg-gold-500 text-ink-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('ta')}
                  className={`px-2 py-0.5 rounded font-medium transition-colors ${
                    language === 'ta' ? 'bg-gold-500 text-ink-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  தமிழ்
                </button>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close Yuva Assist"
                className="p-1 text-slate-300 hover:text-white rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-sm bg-slate-50 dark:bg-ink-900">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[88%] rounded-xl px-3.5 py-2.5 whitespace-pre-wrap leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto bg-ink-900 text-white dark:bg-gold-500 dark:text-ink-950'
                    : 'bg-white dark:bg-ink-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-ink-700'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="inline-flex items-center gap-2 bg-white dark:bg-ink-800 border border-slate-200 dark:border-ink-700 rounded-xl px-3 py-2 text-xs text-slate-500 dark:text-slate-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-gold-500" />
                <span>Thinking…</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="px-3 py-2 border-t border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-950">
            <div className="flex gap-1.5 overflow-x-auto pb-2">
              {(language === 'ta' ? QUICK_PROMPTS_TA : QUICK_PROMPTS_EN).map((p) => (
                <button
                  key={p}
                  onClick={() => void sendMessage(p)}
                  className="whitespace-nowrap shrink-0 text-[11px] px-2.5 py-1 rounded-md border border-slate-200 dark:border-ink-700 text-slate-600 dark:text-slate-300 hover:border-gold-500 hover:text-ink-900 dark:hover:text-gold-400 transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void sendMessage();
                }}
                placeholder={language === 'ta' ? 'கேள்வியை உள்ளிடவும்…' : 'Ask about services or materials…'}
                className="flex-1 text-sm px-3 py-2 rounded-lg border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gold-500"
              />
              <button
                onClick={() => void sendMessage()}
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="p-2 rounded-lg bg-ink-900 text-white dark:bg-gold-500 dark:text-ink-950 disabled:opacity-40 hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>No automated pricing quotes</span>
              <button
                onClick={() => {
                  setOpen(false);
                  onNavigate('/quote');
                }}
                className="text-gold-600 dark:text-gold-400 hover:underline font-medium"
              >
                Request Quote
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-ink-900 text-white dark:bg-gold-500 dark:text-ink-950 shadow-xl hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors font-medium text-sm"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Yuva Assist</span>
        </button>
      )}
    </div>
  );
}
