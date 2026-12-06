'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Loader2, ChevronRight, ChevronLeft, Edit3, Check, Send, RefreshCw } from 'lucide-react';
import StepIndicator from '@/components/StepIndicator';

interface Draft {
  founderId: number;
  founderName: string;
  founderTitle: string;
  startupName: string;
  startupSector: string;
  subject: string;
  body: string;
  reasons: string[];
}

function ComposeContent() {
  const params = useSearchParams();
  const router = useRouter();
  const profileId = params.get('profile');
  const foundersParam = params.get('founders');

  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState<number | null>(null);
  const [sent, setSent] = useState<Set<number>>(new Set());
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profileId || !foundersParam) return;
    fetch(`/api/compose?profile=${profileId}&founders=${foundersParam}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setDrafts(data.drafts || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [profileId, foundersParam]);

  function updateDraft(idx: number, field: 'subject' | 'body', val: string) {
    setDrafts((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  }

  async function sendEmail(draft: Draft, idx: number) {
    setSending(idx);
    setError('');
    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId,
          founderId: draft.founderId,
          subject: draft.subject,
          body: draft.body,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Send failed');
      setSent((prev) => new Set(Array.from(prev).concat(idx)));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSending(null);
    }
  }

  async function regenerate(idx: number) {
    const draft = drafts[idx];
    setSending(idx);
    try {
      const res = await fetch('/api/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, founderId: draft.founderId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      updateDraft(idx, 'subject', data.subject);
      updateDraft(idx, 'body', data.body);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSending(null);
    }
  }

  const allSent = drafts.length > 0 && drafts.every((_, i) => sent.has(i));

  return (
    <div className="min-h-screen bg-surface px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <StepIndicator current={3} />

        <div className="mt-10 mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Review and send</h1>
          <p className="text-slate-400">
            Each email is personalised to what you and the founder have in common. Edit before sending.
          </p>
        </div>

        {loading && (
          <div className="flex flex-col items-center gap-4 py-20">
            <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
            <p className="text-slate-400">Writing your personalised emails...</p>
          </div>
        )}

        {error && (
          <div className="text-red-400 bg-red-900/20 border border-red-800 rounded-xl p-4 mb-4">{error}</div>
        )}

        <div className="space-y-6">
          {drafts.map((draft, i) => (
            <div key={i} className="card p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-semibold">{draft.founderName}</span>
                    <span className="text-slate-500 text-sm">·</span>
                    <span className="text-slate-400 text-sm">{draft.founderTitle}</span>
                  </div>
                  <div className="text-brand-400 text-sm font-medium">{draft.startupName}</div>
                </div>
                <div className="flex items-center gap-2">
                  {sent.has(i) ? (
                    <span className="badge bg-green-900/40 text-green-400 border border-green-800">
                      <Check className="w-3 h-3 mr-1" /> Sent
                    </span>
                  ) : (
                    <>
                      <button
                        onClick={() => regenerate(i)}
                        disabled={sending === i}
                        className="p-2 rounded-lg hover:bg-surface-hover text-slate-400 hover:text-white transition-colors"
                        title="Regenerate email"
                      >
                        <RefreshCw className={`w-4 h-4 ${sending === i ? 'animate-spin' : ''}`} />
                      </button>
                      <button
                        onClick={() => setEditing(editing === i ? null : i)}
                        className={`p-2 rounded-lg transition-colors ${
                          editing === i
                            ? 'bg-brand-500/20 text-brand-400'
                            : 'hover:bg-surface-hover text-slate-400 hover:text-white'
                        }`}
                        title="Edit email"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => sendEmail(draft, i)}
                        disabled={sending === i}
                        className="btn-primary text-sm flex items-center gap-1.5 py-2"
                      >
                        {sending === i ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        Send
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Reasons */}
              {draft.reasons.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {draft.reasons.map((r, j) => (
                    <span key={j} className="badge bg-brand-900/30 text-brand-300 text-xs border border-brand-800/50">
                      {r}
                    </span>
                  ))}
                </div>
              )}

              {/* Subject */}
              <div className="mb-3">
                <label className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1 block">Subject</label>
                {editing === i ? (
                  <input
                    className="input text-sm"
                    value={draft.subject}
                    onChange={(e) => updateDraft(i, 'subject', e.target.value)}
                  />
                ) : (
                  <div className="text-sm text-slate-200 bg-surface-card/50 rounded-lg px-3 py-2 border border-surface-border">
                    {draft.subject}
                  </div>
                )}
              </div>

              {/* Body */}
              <div>
                <label className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1 block">Body</label>
                {editing === i ? (
                  <textarea
                    className="input text-sm font-mono leading-relaxed resize-none"
                    rows={10}
                    value={draft.body}
                    onChange={(e) => updateDraft(i, 'body', e.target.value)}
                  />
                ) : (
                  <div className="text-sm text-slate-300 bg-surface-card/50 rounded-lg px-3 py-3 border border-surface-border whitespace-pre-wrap font-mono leading-relaxed">
                    {draft.body}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {allSent && (
          <div className="mt-8 text-center">
            <div className="text-green-400 font-semibold mb-2">All emails sent!</div>
            <button
              onClick={() => router.push('/dashboard')}
              className="btn-primary flex items-center gap-2 mx-auto"
            >
              Track your outreach <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {!loading && drafts.length > 0 && !allSent && (
          <div className="mt-6 flex gap-3 justify-between">
            <button
              onClick={() => router.back()}
              className="btn-secondary flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="btn-secondary text-sm"
            >
              View tracker →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ComposePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface flex items-center justify-center"><Loader2 className="w-8 h-8 text-brand-400 animate-spin" /></div>}>
      <ComposeContent />
    </Suspense>
  );
}
