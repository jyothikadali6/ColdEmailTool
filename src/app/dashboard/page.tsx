'use client';

import { useEffect, useState } from 'react';
import { Loader2, Mail, CheckCircle2, Clock, XCircle, MessageSquare, Plus, TrendingUp, Users, Send } from 'lucide-react';
import Link from 'next/link';

interface OutreachRow {
  id: number;
  founder_name: string;
  founder_title: string;
  startup_name: string;
  startup_city: string;
  subject: string;
  status: string;
  sent_at: string | null;
  reply_received: number;
  created_at: string;
  notes: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  draft: { label: 'Draft', color: 'bg-slate-800 text-slate-300', icon: Clock },
  sent: { label: 'Sent', color: 'bg-blue-900/40 text-blue-300 border border-blue-800', icon: Send },
  replied: { label: 'Replied', color: 'bg-green-900/40 text-green-300 border border-green-800', icon: CheckCircle2 },
  bounced: { label: 'Bounced', color: 'bg-red-900/40 text-red-300 border border-red-800', icon: XCircle },
};

export default function DashboardPage() {
  const [rows, setRows] = useState<OutreachRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/outreach')
      .then((r) => r.json())
      .then((d) => {
        setRows(d.rows || []);
        const n: Record<number, string> = {};
        (d.rows || []).forEach((r: OutreachRow) => { n[r.id] = r.notes || ''; });
        setNotes(n);
      })
      .finally(() => setLoading(false));
  }, []);

  async function updateStatus(id: number, status: string) {
    setUpdating(id);
    await fetch('/api/outreach', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    setUpdating(null);
  }

  async function saveNotes(id: number) {
    await fetch('/api/outreach', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, notes: notes[id] }),
    });
  }

  const stats = {
    total: rows.length,
    sent: rows.filter((r) => r.status === 'sent' || r.status === 'replied').length,
    replied: rows.filter((r) => r.status === 'replied').length,
    draft: rows.filter((r) => r.status === 'draft').length,
  };

  return (
    <div className="min-h-screen bg-surface px-4 py-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Outreach tracker</h1>
            <p className="text-slate-400">Track every email you've sent and what happened next.</p>
          </div>
          <Link href="/onboard" className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> New outreach
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, icon: Users, color: 'text-slate-300' },
            { label: 'Sent', value: stats.sent, icon: Send, color: 'text-blue-400' },
            { label: 'Replied', value: stats.replied, icon: MessageSquare, color: 'text-green-400' },
            { label: 'Drafts', value: stats.draft, icon: Clock, color: 'text-slate-400' },
          ].map((s, i) => (
            <div key={i} className="card p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-500 text-sm">{s.label}</span>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Reply rate */}
        {stats.sent > 0 && (
          <div className="card p-4 mb-6 flex items-center gap-4">
            <TrendingUp className="w-5 h-5 text-brand-400 shrink-0" />
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-300">Reply rate</span>
                <span className="text-brand-400 font-medium">
                  {stats.sent > 0 ? Math.round((stats.replied / stats.sent) * 100) : 0}%
                </span>
              </div>
              <div className="h-1.5 bg-surface-hover rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 rounded-full transition-all"
                  style={{ width: `${stats.sent > 0 ? (stats.replied / stats.sent) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
          </div>
        )}

        {!loading && rows.length === 0 && (
          <div className="card p-16 text-center">
            <Mail className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">No outreach yet. Start by building your profile and finding matches.</p>
            <Link href="/onboard" className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Start your first outreach
            </Link>
          </div>
        )}

        {/* Table */}
        {rows.length > 0 && (
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wide px-5 py-3">Founder</th>
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wide px-5 py-3">Startup</th>
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wide px-5 py-3 hidden md:table-cell">Subject</th>
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wide px-5 py-3">Status</th>
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wide px-5 py-3">Update</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const cfg = STATUS_CONFIG[row.status] || STATUS_CONFIG.draft;
                  return (
                    <>
                      <tr
                        key={row.id}
                        className="border-b border-surface-border/50 hover:bg-surface-hover/30 cursor-pointer transition-colors"
                        onClick={() => setExpanded(expanded === row.id ? null : row.id)}
                      >
                        <td className="px-5 py-4">
                          <div className="text-sm font-medium text-white">{row.founder_name}</div>
                          <div className="text-xs text-slate-500">{row.founder_title}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="text-sm text-slate-300">{row.startup_name}</div>
                          <div className="text-xs text-slate-500">{row.startup_city}</div>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <div className="text-xs text-slate-400 max-w-xs truncate">{row.subject}</div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`badge text-xs ${cfg.color}`}>
                            {cfg.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <select
                            value={row.status}
                            onChange={(e) => { e.stopPropagation(); updateStatus(row.id, e.target.value); }}
                            onClick={(e) => e.stopPropagation()}
                            disabled={updating === row.id}
                            className="bg-surface-hover border border-surface-border rounded-lg text-xs text-slate-300 px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500"
                          >
                            <option value="draft">Draft</option>
                            <option value="sent">Sent</option>
                            <option value="replied">Replied</option>
                            <option value="bounced">Bounced</option>
                          </select>
                        </td>
                      </tr>
                      {expanded === row.id && (
                        <tr key={`${row.id}-expanded`} className="bg-surface-card/30">
                          <td colSpan={5} className="px-5 py-4">
                            <div className="text-xs text-slate-400 mb-2 font-medium uppercase tracking-wide">Notes</div>
                            <div className="flex gap-3">
                              <textarea
                                className="input text-sm resize-none flex-1"
                                rows={2}
                                placeholder="Add a note..."
                                value={notes[row.id] || ''}
                                onChange={(e) => setNotes({ ...notes, [row.id]: e.target.value })}
                              />
                              <button
                                onClick={() => saveNotes(row.id)}
                                className="btn-secondary text-xs px-3 py-1.5 self-start"
                              >
                                Save
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
