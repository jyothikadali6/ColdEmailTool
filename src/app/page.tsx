'use client';

import { useState } from 'react';
import { Zap, Users, Mail, BarChart3, ChevronRight, Star } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Nav */}
      <nav className="border-b border-surface-border px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-white text-lg">Proofr</span>
          </div>
          <Link href="/onboard" className="btn-primary text-sm">
            Get started →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-brand-900/40 border border-brand-800 rounded-full px-4 py-1.5 text-sm text-brand-300 mb-8">
            <Star className="w-3.5 h-3.5" />
            Built for India's startup ecosystem
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Cold outreach that<br />
            <span className="text-brand-400">actually lands</span>
          </h1>

          <p className="text-xl text-slate-400 mb-10 leading-relaxed max-w-xl mx-auto">
            Upload your CV. Find the right founders at Indian startups.
            Get a personalised email written for each one. Send and track.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link href="/onboard" className="btn-primary text-base px-8 py-3">
              Start for free
            </Link>
            <Link href="/dashboard" className="btn-secondary text-base px-8 py-3">
              View demo
            </Link>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20">
            {[
              { icon: Users, label: 'Add your profile', desc: 'Upload CV or fill in your background' },
              { icon: ChevronRight, label: 'Get matched', desc: 'Ranked list of relevant founders' },
              { icon: Mail, label: 'Review emails', desc: 'Personalised drafts for each one' },
              { icon: BarChart3, label: 'Track outreach', desc: 'See who replied and what\'s next' },
            ].map((step, i) => (
              <div key={i} className="card p-5 text-left">
                <div className="w-9 h-9 bg-brand-900/50 rounded-lg flex items-center justify-center mb-3">
                  <step.icon className="w-4.5 h-4.5 text-brand-400" size={18} />
                </div>
                <div className="text-sm font-medium text-white mb-1">{step.label}</div>
                <div className="text-xs text-slate-500">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
