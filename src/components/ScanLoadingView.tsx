import { Check, Loader2 } from 'lucide-react';
import type { ScanProgressUpdate } from '../types/accessibility';

interface ScanLoadingViewProps {
  targetHost: string;
  progress: ScanProgressUpdate;
}

const PROGRESS_LABELS = [
  'Validating website address and audit profile',
  'Inspecting keyboard navigation & focus order',
  'Evaluating colour contrast & text readability',
  'Checking image alt text & page landmark structure',
  'Compiling demonstration accessibility report',
];

export function ScanLoadingView({
  targetHost,
  progress,
}: ScanLoadingViewProps) {
  const percentage = Math.round((progress.stepIndex / progress.totalSteps) * 100);

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="py-16 sm:py-24 bg-gradient-to-b from-sky-50/70 to-white min-h-[70vh] flex items-center"
    >
      <div className="max-w-xl w-full mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl border border-sky-200 p-7 sm:p-9 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-sky-700">
                Preparing Audit Preview
              </p>
              <h1 className="font-display text-xl font-bold text-slate-900 truncate">
                {targetHost}
              </h1>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-2">
              <span>{progress.label}</span>
              <span className="font-mono tabular-nums">{percentage}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-sky-100 overflow-hidden">
              <div
                className="h-full bg-sky-600 transition-all duration-300 ease-out"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          <ul className="mt-6 space-y-2.5 text-sm">
            {PROGRESS_LABELS.map((stepText, idx) => {
              const stepNumber = idx + 1;
              const isDone = stepNumber < progress.stepIndex;
              const isCurrent = stepNumber === progress.stepIndex;

              return (
                <li
                  key={stepText}
                  className={`flex items-center gap-2.5 ${
                    isDone
                      ? 'text-slate-700'
                      : isCurrent
                        ? 'text-sky-800 font-medium'
                        : 'text-slate-400'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 ${
                      isDone
                        ? 'bg-sky-600 text-white'
                        : isCurrent
                          ? 'bg-sky-100 text-sky-700 border border-sky-300'
                          : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isDone ? <Check className="w-3 h-3" /> : stepNumber}
                  </span>
                  <span>{stepText}</span>
                </li>
              );
            })}
          </ul>

          <p className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-500">
            Demonstration mode: generating sample accessibility findings because no live
            axe-core scanner service is connected yet.
          </p>
        </div>
      </div>
    </section>
  );
}
