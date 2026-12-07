import { FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router';
import { Bot, Send, X } from 'lucide-react';
import { Button } from './ui/button';
import { shouldShowBusAssistant } from '../lib/assistantVisibility';
import { apiPost } from '../lib/api';
import type { AssistantAskResponse } from '../lib/types';

type ChatRole = 'user' | 'assistant';

interface ChatMessage {
  role: ChatRole;
  text: string;
}

const GREETING =
  'Hi! I am the DIU Bus AI Assistant. Ask naturally about live buses, routes, stops, and schedules — for example how to reach Dhanmondi, where BUS-003 is, or the next Mirpur departure.';

const QUICK_CHIPS = [
  'Where is BUS-003 now?',
  'When will it reach Mirpur-10?',
  'Next Route 3 weekday bus?',
  'How do I get to Dhanmondi from campus?',
  'Which route goes to Uttara?',
];

const HISTORY_LIMIT = 6;

export function BusAssistantChat() {
  const location = useLocation();
  const visible = shouldShowBusAssistant(location.pathname);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', text: GREETING },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'llm' | 'rules' | null>(null);
  const [mounted, setMounted] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!visible) {
      setOpen(false);
    }
  }, [visible, location.pathname]);

  useEffect(() => {
    if (!open) {
      return;
    }

    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  async function sendQuestion(question: string) {
    const trimmed = question.trim();

    if (!trimmed || loading) {
      return;
    }

    const history = messages
      .filter((message) => message.text !== GREETING)
      .slice(-HISTORY_LIMIT)
      .map((message) => ({ role: message.role, text: message.text }));

    setInput('');
    setMessages((current) => [...current, { role: 'user', text: trimmed }]);
    setLoading(true);

    try {
      const data = await apiPost<AssistantAskResponse>('/assistant/ask', {
        question: trimmed,
        history,
      });
      setMode(data.mode ?? null);
      setMessages((current) => [...current, { role: 'assistant', text: data.answer }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: error instanceof Error ? error.message : 'Failed to get an answer. Try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void sendQuestion(input);
  }

  if (!mounted || !visible) {
    return null;
  }

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-end p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:right-4 sm:bottom-4 sm:p-0">
      <div className="flex w-full max-w-[24rem] flex-col items-end gap-3">
      {open && (
        <div className="assistant-panel-in pointer-events-auto flex h-[min(32rem,calc(100dvh-10.25rem-env(safe-area-inset-bottom)))] w-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-blue-700 px-3 py-3 text-white sm:px-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">DIU Bus Assistant</div>
                <div className="truncate text-xs text-blue-100">Live buses, routes, and schedules</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 transition hover:bg-white/15"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-slate-50 p-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    message.role === 'user'
                      ? 'bg-blue-700 text-white'
                      : 'border border-slate-200 bg-white text-slate-800 shadow-sm'
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-500 shadow-sm">
                  Thinking…
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="border-t border-slate-200 bg-white p-3">
            <div className="mb-2 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendQuestion(chip)}
                  className="shrink-0 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[11px] whitespace-nowrap text-slate-700 transition hover:border-blue-400 hover:text-blue-700 disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask naturally about DIU buses…"
                maxLength={500}
                disabled={loading}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-60"
              />
              <Button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-blue-700 text-white hover:bg-blue-800"
              >
                <Send className="h-4 w-4" />
                <span className="sr-only">Send</span>
              </Button>
            </form>

            {mode && (
              <p className="mt-2 text-[11px] text-slate-500">
                {mode === 'llm'
                  ? 'Powered by free Gemini AI (grounded in DIU transport data).'
                  : 'Using rule-based answers (Gemini unavailable or not configured).'}
              </p>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={`pointer-events-auto flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white shadow-lg ring-4 ring-blue-200 transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 ${open ? '' : 'assistant-lift'}`}
        aria-label={open ? 'Close DIU Bus Assistant' : 'Open DIU Bus Assistant'}
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-7 w-7" />}
      </button>
      </div>
    </div>,
    document.body,
  );
}
