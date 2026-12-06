import Link from 'next/link';
import { Check, Zap } from 'lucide-react';

const STEPS = [
  { label: 'Profile', href: '/onboard' },
  { label: 'Matches', href: '/matches' },
  { label: 'Compose', href: '/compose' },
  { label: 'Track', href: '/dashboard' },
];

export default function StepIndicator({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <div className="flex items-center justify-between max-w-md mx-auto">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors mr-6">
        <div className="w-6 h-6 bg-brand-500 rounded-md flex items-center justify-center">
          <Zap className="w-3 h-3 text-white" />
        </div>
        <span className="text-sm font-semibold text-white">Proofr</span>
      </Link>

      <div className="flex items-center gap-2 flex-1">
        {STEPS.map((step, i) => {
          const stepNum = i + 1;
          const done = stepNum < current;
          const active = stepNum === current;

          return (
            <div key={i} className="flex items-center gap-2 flex-1 last:flex-none">
              <div className="flex items-center gap-1.5">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                    done
                      ? 'bg-brand-500 text-white'
                      : active
                      ? 'bg-brand-500 text-white ring-4 ring-brand-500/20'
                      : 'bg-surface-card border border-surface-border text-slate-500'
                  }`}
                >
                  {done ? <Check className="w-3 h-3" /> : stepNum}
                </div>
                <span
                  className={`text-xs font-medium hidden sm:block ${
                    active ? 'text-white' : done ? 'text-brand-400' : 'text-slate-500'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`h-px flex-1 mx-1 ${done ? 'bg-brand-500' : 'bg-surface-border'}`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
