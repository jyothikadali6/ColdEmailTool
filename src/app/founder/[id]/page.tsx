'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, Briefcase, GraduationCap, Globe, Linkedin, Building2, MapPin, Tag, ChevronRight } from 'lucide-react';

export default function FounderProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [founder, setFounder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/founders/${id}`)
      .then((r) => r.json())
      .then((d) => setFounder(d.founder))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  if (!founder) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center text-slate-400">
        Founder not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        {/* Profile header */}
        <div className="card p-7 mb-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-brand-900/50 flex items-center justify-center text-2xl font-bold text-brand-400 shrink-0">
              {founder.name.charAt(0)}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white mb-0.5">{founder.name}</h1>
              <div className="text-brand-400 font-medium mb-2">{founder.title}</div>
              <div className="flex items-center gap-4 flex-wrap">
                <span className="flex items-center gap-1.5 text-sm text-slate-400">
                  <Building2 className="w-3.5 h-3.5" /> {founder.startup_name}
                </span>
                {founder.startup_city && (
                  <span className="flex items-center gap-1.5 text-sm text-slate-400">
                    <MapPin className="w-3.5 h-3.5" /> {founder.startup_city}
                  </span>
                )}
                {founder.startup_stage && (
                  <span className="badge bg-brand-900/40 text-brand-300 border border-brand-800/50 text-xs">
                    {founder.startup_stage}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Startup details */}
        {founder.startup_description && (
          <div className="card p-6 mb-4">
            <h2 className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-3">About {founder.startup_name}</h2>
            <p className="text-slate-300 text-sm leading-relaxed">{founder.startup_description}</p>
            <div className="flex gap-3 mt-4">
              {founder.startup_website && (
                <a
                  href={founder.startup_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-brand-400 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" /> Website
                </a>
              )}
              {founder.startup_linkedin && (
                <a
                  href={founder.startup_linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-brand-400 transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                </a>
              )}
            </div>
          </div>
        )}

        {/* Founder bio */}
        {founder.bio && (
          <div className="card p-6 mb-4">
            <h2 className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-3">About {founder.name.split(' ')[0]}</h2>
            <p className="text-slate-300 text-sm leading-relaxed">{founder.bio}</p>
          </div>
        )}

        {/* Background */}
        <div className="card p-6 mb-4 space-y-5">
          {founder.education && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <GraduationCap className="w-4 h-4 text-brand-400" />
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">Education</span>
              </div>
              <p className="text-slate-300 text-sm">{founder.education}</p>
            </div>
          )}

          {founder.previous_companies && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Briefcase className="w-4 h-4 text-brand-400" />
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">Previous companies</span>
              </div>
              <p className="text-slate-300 text-sm">{founder.previous_companies}</p>
            </div>
          )}

          {founder.skills && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Tag className="w-4 h-4 text-brand-400" />
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">Skills</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {founder.skills.split(',').map((s: string, i: number) => (
                  <span key={i} className="badge bg-surface-hover text-slate-300 text-xs border border-surface-border">
                    {s.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Links */}
        {founder.linkedin_url && (
          <div className="card p-5 mb-6">
            <a
              href={founder.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-slate-300 hover:text-brand-400 transition-colors"
            >
              <Linkedin className="w-4 h-4" /> View LinkedIn profile
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
