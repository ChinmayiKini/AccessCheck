import { HOW_IT_WORKS_STEPS } from '../data/accessibilityParameters';

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="py-16 sm:py-20 bg-sky-50/45 border-y border-sky-100"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-sky-700">How It Works</p>
          <h2
            id="how-it-works-heading"
            className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
          >
            From webpage URL to clear accessibility fixes in three steps
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Designed to keep technical audits understandable for site owners while giving
            developers concrete WCAG references and markup guidance.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <li
              key={item.step}
              className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-7 shadow-xs flex flex-col justify-between"
            >
              <div>
                <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                  Step {item.step}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
