'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, User, ChevronRight, Loader2, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import StepIndicator from '@/components/StepIndicator';

type Mode = 'upload' | 'manual';

export default function OnboardPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>('upload');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    education: '',
    companies: '',
    skills: '',
    interests: '',
  });

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setLoading(true);
    setError('');

    const fd = new FormData();
    fd.append('file', file);

    try {
      const res = await fetch('/api/parse-cv', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Parse failed');
      setForm(data);
      setMode('manual'); // Switch to form view to review/edit
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email) {
      setError('Name and email are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.push(`/matches?profile=${data.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <StepIndicator current={1} />

        <div className="mt-10">
          <h1 className="text-3xl font-bold text-white mb-2">Your background</h1>
          <p className="text-slate-400 mb-8">
            Upload your CV or fill in the form. We extract the facts we need to find the right founders.
          </p>

          {/* Mode tabs */}
          <div className="flex gap-2 mb-8">
            <button
              onClick={() => setMode('upload')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                mode === 'upload'
                  ? 'bg-brand-500 text-white'
                  : 'bg-surface-card border border-surface-border text-slate-400 hover:text-white'
              }`}
            >
              <Upload className="w-4 h-4" /> Upload CV
            </button>
            <button
              onClick={() => setMode('manual')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                mode === 'manual'
                  ? 'bg-brand-500 text-white'
                  : 'bg-surface-card border border-surface-border text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" /> Fill manually
            </button>
          </div>

          {mode === 'upload' && (
            <div
              className="card border-2 border-dashed border-surface-border hover:border-brand-500 transition-colors p-12 text-center cursor-pointer"
              onClick={() => fileRef.current?.click()}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.txt,.doc,.docx"
                className="hidden"
                onChange={handleUpload}
              />
              {loading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
                  <p className="text-slate-400">Parsing your CV...</p>
                </div>
              ) : fileName ? (
                <div className="flex flex-col items-center gap-3">
                  <CheckCircle2 className="w-10 h-10 text-green-400" />
                  <p className="text-white font-medium">{fileName}</p>
                  <p className="text-slate-400 text-sm">Parsed successfully — review below</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 bg-brand-900/40 rounded-2xl flex items-center justify-center mb-2">
                    <FileText className="w-7 h-7 text-brand-400" />
                  </div>
                  <p className="text-white font-medium">Drop your CV here or click to browse</p>
                  <p className="text-slate-500 text-sm">PDF, TXT, DOC — up to 5MB</p>
                </div>
              )}
            </div>
          )}

          {(mode === 'manual' || fileName) && (
            <form onSubmit={handleSubmit} className="space-y-5 mt-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Full name *</label>
                  <input
                    className="input"
                    placeholder="Rahul Sharma"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input
                    className="input"
                    type="email"
                    placeholder="rahul@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label">Education</label>
                <input
                  className="input"
                  placeholder="B.Tech Computer Science, IIT Delhi"
                  value={form.education}
                  onChange={(e) => setForm({ ...form, education: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Previous companies</label>
                <input
                  className="input"
                  placeholder="Google, Swiggy, McKinsey"
                  value={form.companies}
                  onChange={(e) => setForm({ ...form, companies: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Skills</label>
                <input
                  className="input"
                  placeholder="Python, React, Machine Learning, Product Management"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Interests / domains you care about</label>
                <input
                  className="input"
                  placeholder="Fintech, B2B SaaS, AI, Climate tech"
                  value={form.interests}
                  onChange={(e) => setForm({ ...form, interests: e.target.value })}
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-xl px-4 py-3">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    Find matching founders <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
