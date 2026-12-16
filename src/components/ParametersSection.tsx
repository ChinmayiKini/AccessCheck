import {
  Contrast,
  FileText,
  Image as ImageIcon,
  Keyboard,
  LayoutTemplate,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { ACCESSIBILITY_PARAMETERS } from '../data/accessibilityParameters';
import type { AccessibilityParameterId } from '../types/accessibility';

const PARAMETER_ICONS: Record<
  AccessibilityParameterId,
  ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  'keyboard-navigation': Keyboard,
  'colour-contrast': Contrast,
  'alt-text': ImageIcon,
  'text-readability': FileText,
  'page-structure': LayoutTemplate,
};

export function ParametersSection() {
  return (
    <section
      id="parameters"
      aria-labelledby="parameters-heading"
      className="py-16 sm:py-24 bg-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-sky-700">
              Core Audit Parameters
            </p>
            <h2
              id="parameters-heading"
              className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
            >
              Five accessibility pillars evaluated on every page
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Aligned with WCAG 2.1 Level A and Level AA success criteria to cover the
            most impactful barriers visitors encounter.
          </p>
        </div>

        {/* Asymmetric 6-column Bento Grid (2 featured + 3 balanced) */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-6 gap-6">
          {ACCESSIBILITY_PARAMETERS.map((param, index) => {
            const Icon = PARAMETER_ICONS[param.id];
            const colSpanClass = index < 2 ? 'md:col-span-3' : 'md:col-span-2';

            return (
              <article
                key={param.id}
                className={`${colSpanClass} rounded-2xl border border-slate-200 hover:border-sky-300 bg-white p-6 sm:p-7 transition-colors flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden={true} />
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums pt-1">
                      {param.wcagSummary}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg sm:text-xl font-semibold text-slate-900">
                    {param.name}
                  </h3>

                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {param.shortDescription}
                  </p>

                  {index < 2 && (
                    <p className="mt-2.5 text-sm text-slate-500 leading-relaxed">
                      {param.impactDetail}
                    </p>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                    {param.examplesChecked.map((example) => (
                      <li key={example} className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="text-sky-600 font-semibold"
                        >
                          ·
                        </span>
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
