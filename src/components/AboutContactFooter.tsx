import { CheckCircle2, Mail, Send, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface AboutContactFooterProps {
  onNavigateHomeSection: (sectionId: string) => void;
}

export function AboutContactFooter({
  onNavigateHomeSection,
}: AboutContactFooterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setFormError('Please share a brief message (at least 10 characters).');
      return;
    }

    setFormError(null);
    setSubmitted(true);
    setName('');
    setEmail('');
    setWebsite('');
    setMessage('');
  };

  return (
    <>
      {/* About Section */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="py-16 sm:py-20 bg-sky-50/45 border-t border-sky-100"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-sky-700">
                About AccessCheck
              </p>
              <h2
                id="about-heading"
                className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
              >
                Built to make web accessibility practical for every team
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Over a billion people rely on assistive technologies, keyboard
                navigation, clear contrast, and structured markup to use the web
                effectively. Yet accessibility reports often feel overly cryptic
                for small teams and site owners.
              </p>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                AccessCheck bridges that gap by translating WCAG 2.1 standards into
                clear severity priorities, plain-English explanations, and concrete
                HTML or CSS corrections.
              </p>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-sky-100 p-6 sm:p-7 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Modular Scanner Architecture
                </h3>
              </div>

              <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                AccessCheck separates its user interface from the scanning engine so
                you can inspect realistic demonstration reports right away and plug in
                a live backend scanner when ready.
              </p>

              <dl className="mt-5 pt-5 border-t border-slate-100 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-500">Active Preview Mode</dt>
                  <dd className="font-medium text-slate-900 text-right">
                    Sample Demonstration Data
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-500">Standards Mapping</dt>
                  <dd className="font-medium text-slate-900 text-right">
                    WCAG 2.1 Level A & AA
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-500">Backend Adapter</dt>
                  <dd className="font-mono text-xs text-sky-800 bg-sky-50 px-2 py-1 rounded-md">
                    axe-core /api/scan ready
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="py-16 sm:py-20 bg-white border-t border-sky-100"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold text-sky-700">Contact</p>
              <h2
                id="contact-heading"
                className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
              >
                Questions about improving your site’s accessibility?
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Send a note if you would like help interpreting a WCAG guideline,
                prioritising fixes, or integrating an automated axe-core workflow.
              </p>

              <div className="mt-6 flex items-center gap-3 text-sm text-slate-700">
                <Mail className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                <span>hello@accesscheck.example</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div
                  role="status"
                  className="rounded-2xl border border-sky-200 bg-sky-50/70 p-6 sm:p-8"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 text-sky-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-display text-lg font-semibold text-slate-900">
                        Message received
                      </h3>
                      <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                        Thank you for reaching out. This demonstration form validated
                        your submission cleanly on the client side.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="mt-4 px-4 py-2 text-sm font-medium text-sky-800 bg-white border border-sky-200 hover:border-sky-300 rounded-lg transition-colors cursor-pointer"
                      >
                        Send another message
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleContactSubmit}
                  noValidate
                  className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none text-sm text-slate-900"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none text-sm text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-website"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Website URL <span className="text-slate-500 font-normal">(optional)</span>
                    </label>
                    <input
                      id="contact-website"
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourwebsite.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      How can we help?
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your website or accessibility goals..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none text-sm text-slate-900 resize-y"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-sm text-red-700">
                      {formError}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <span>Send Message</span>
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="border-t border-sky-100 bg-sky-50/30 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span className="font-display text-base font-bold text-slate-900">
              AccessCheck
            </span>
            <p className="mt-1 text-sm text-slate-600">
              Website Accessibility Checker · Designed for clarity and WCAG alignment.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-sm text-slate-600"
          >
            <button
              type="button"
              onClick={() => onNavigateHomeSection('home')}
              className="hover:text-sky-700 transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigateHomeSection('how-it-works')}
              className="hover:text-sky-700 transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => onNavigateHomeSection('about')}
              className="hover:text-sky-700 transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => onNavigateHomeSection('contact')}
              className="hover:text-sky-700 transition-colors cursor-pointer"
            >
              Contact
            </button>
          </nav>
        </div>
      </footer>
    </>
  );
}
