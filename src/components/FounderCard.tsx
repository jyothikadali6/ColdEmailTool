import { Building2, MapPin, TrendingUp, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

interface Props {
  match: {
    founder: {
      id: number;
      name: string;
      title: string;
      linkedin_url: string;
      startup_name: string;
      startup_sector: string;
      startup_city: string;
      startup_stage: string;
      startup_description: string;
      education: string;
      previous_companies: string;
      skills: string;
    };
    score: number;
    reasons: string[];
  };
  rank: number;
  selected: boolean;
  onToggle: () => void;
}

export default function FounderCard({ match, rank, selected, onToggle }: Props) {
  const { founder, score, reasons } = match;
  const [expanded, setExpanded] = useState(false);

  const scoreColor =
    score >= 70
      ? 'text-green-400 bg-green-900/30 border-green-800'
      : score >= 40
      ? 'text-brand-400 bg-brand-900/30 border-brand-800'
      : 'text-slate-400 bg-slate-800 border-slate-700';

  return (
    <div
      className={`card p-5 transition-all duration-200 cursor-pointer ${
        selected ? 'ring-2 ring-brand-500 border-brand-500' : 'hover:border-slate-500'
      }`}
      onClick={onToggle}
    >
      <div className="flex items-start gap-4">
        {/* Rank + select */}
        <div className="flex flex-col items-center gap-2 shrink-0">
          <div
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
              selected ? 'bg-brand-500 border-brand-500' : 'border-surface-border bg-surface'
            }`}
          >
            {selected && (
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <span className="text-xs text-slate-500 font-mono">#{rank}</span>
        </div>

        {/* Avatar */}
        <div className="w-11 h-11 rounded-xl bg-brand-900/50 flex items-center justify-center text-lg font-bold text-brand-400 shrink-0">
          {founder.name.charAt(0)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div>
              <span className="text-white font-semibold">{founder.name}</span>
              <span className="text-slate-500 text-sm ml-2">{founder.title}</span>
            </div>
            <span className={`badge text-xs font-semibold border shrink-0 ${scoreColor}`}>
              {score}% match
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400 mb-3">
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5" /> {founder.startup_name}
            </span>
            {founder.startup_city && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {founder.startup_city}
              </span>
            )}
            {founder.startup_stage && (
              <span className="badge bg-surface-hover text-slate-300 border border-surface-border text-xs">
                {founder.startup_stage}
              </span>
            )}
            {founder.startup_sector && (
              <span className="badge bg-brand-900/20 text-brand-300 border border-brand-800/30 text-xs">
                {founder.startup_sector}
              </span>
            )}
          </div>

          {/* Reasons */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {reasons.slice(0, 2).map((r, i) => (
              <span key={i} className="text-xs text-slate-400 bg-surface-hover px-2 py-0.5 rounded-md border border-surface-border">
                {r}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Expandable details */}
      <div className="mt-3 pl-11 ml-10">
        <button
          onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
          className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300 transition-colors"
        >
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          {expanded ? 'Less' : 'More details'}
        </button>

        {expanded && (
          <div className="mt-3 space-y-2 text-sm text-slate-400 animate-fade-in">
            {founder.startup_description && (
              <p className="text-slate-300 leading-relaxed">{founder.startup_description}</p>
            )}
            {founder.education && (
              <div><span className="text-slate-500">Education: </span>{founder.education}</div>
            )}
            {founder.previous_companies && (
              <div><span className="text-slate-500">Previously at: </span>{founder.previous_companies}</div>
            )}
            <div className="flex items-center gap-3 pt-1">
              <Link
                href={`/founder/${founder.id}`}
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors"
              >
                Full profile <ExternalLink className="w-3 h-3" />
              </Link>
              {founder.linkedin_url && (
                <a
                  href={founder.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs text-slate-400 hover:text-brand-400 flex items-center gap-1 transition-colors"
                >
                  LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
