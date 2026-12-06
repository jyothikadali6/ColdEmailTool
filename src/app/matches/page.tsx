'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Loader2, ChevronRight, Building2, MapPin, TrendingUp, Sparkles } from 'lucide-react';
import StepIndicator from '@/components/StepIndicator';
import FounderCard from '@/components/FounderCard';

function MatchesContent() {
  const params = useSearchParams();
  const router = useRouter();
  const profileId = params.get('profile');

  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!profileId) return;
    fetch(`/api/matches?profile=${profileId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setMatches(data.matches || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [profileId]);

  function toggle(founderId: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(founderId)) next.delete(founderId);
      else next.add(founderId);
      return next;
    });
  }

  function proceed() {
    if (selected.size === 0) return;
    const ids = [...selected].join(',');
    router.push(`/compose?profile=${profileId}&founders=${ids}`);
  }

  return (
    <div className="min-h-screen bg-surface px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <StepIndicator current={2} />

        <div className="mt-10 mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Your matches</h1>
            <p className="text-slate-400">
              Founders ranked by relevance to your background. Select who you'd like to reach out to.
            </p>
          </div>
          {selected.size > 0 && (
            <button onClick={proceed} className="btn-primary flex items-center gap-2 shrink-0">
              Draft emails ({selected.size}) <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {loading && (
          <div className="flex flex-col items-center gap-4 py-20">
            <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
            <p className="text-slate-400">Finding the best matches for you...</p>
          </div>
        )}

        {error && (
          <div className="text-red-400 bg-red-900/20 border border-red-800 rounded-xl p-4">{error}</div>
        )}

        {!loading && matches.length === 0 && !error && (
          <div className="text-center py-20 text-slate-500">
            No matches found. Try adding more skills and interests to your profile.
          </div>
        )}

        <div className="space-y-3">
          {matches.map((match, i) => (
            <FounderCard
              key={match.founder.id}
              match={match}
              rank={i + 1}
              selected={selected.has(match.founder.id)}
              onToggle={() => toggle(match.founder.id)}
            />
          ))}
        </div>

        {!loading && matches.length > 0 && selected.size > 0 && (
          <div className="mt-8 flex justify-end">
            <button onClick={proceed} className="btn-primary flex items-center gap-2">
              Draft emails for {selected.size} founder{selected.size > 1 ? 's' : ''} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MatchesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface flex items-center justify-center"><Loader2 className="w-8 h-8 text-brand-400 animate-spin" /></div>}>
      <MatchesContent />
    </Suspense>
  );
}
