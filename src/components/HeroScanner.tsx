import { AlertCircle, ArrowRight, Globe, SearchCheck } from 'lucide-react';
import { type FormEvent, type RefObject, useState } from 'react';
import { SAMPLE_DEMO_SITES } from '../data/accessibilityParameters';
import { validateWebsiteUrl } from '../utils/urlValidation';

interface HeroScannerProps {
  urlInputRef: RefObject<HTMLInputElement | null>;
  isScanning: boolean;
  onScanSubmit: (normalizedUrl: string, displayHost: string) => void;
}

export function HeroScanner({
  urlInputRef,
  isScanning,
  onScanSubmit,
}: HeroScannerProps) {
  const [urlValue, setUrlValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateWebsiteUrl(urlValue);

    if (!result.isValid || !result.normalizedUrl || !result.displayHost) {
      setValidationError(result.error ?? 'Please enter a valid website URL.');
      urlInputRef.current?.focus();
      return;
    }

    setValidationError(null);
    onScanSubmit(result.normalizedUrl, result.displayHost);
  };

  const handleSampleClick = (sampleUrl: string) => {
    setUrlValue(sampleUrl);
    setValidationError(null);
    const result = validateWebsiteUrl(sampleUrl);
    if (result.isValid && result.normalizedUrl && result.displayHost) {
      onScanSubmit(result.normalizedUrl, result.displayHost);
    }
  };

  return (
    <section
      id="home"
      className="relative bg-gradient-to-b from-sky-50/75 via-sky-50/25 to-white pt-12 pb-16 sm:pt-16 sm:pb-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Heading, Description, URL Scanner */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-medium text-sky-700 mb-4 flex flex-wrap items-center gap-2">
              <span>Website Accessibility Checker</span>
              <span aria-hidden="true" className="text-sky-300">
                ·
              </span>
              <span className="text-slate-600">WCAG 2.1 Aligned</span>
              <span aria-hidden="true" className="text-sky-300">
                ·
              </span>
              <span className="text-slate-600">Interactive Demo Preview</span>
            </p>

            <h1
              className="font-display font-bold tracking-tight text-slate-900 leading-[1.12] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Make Your Website Accessible to Everyone.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              AccessCheck helps website owners and developers spot common
              accessibility barriers across keyboard navigation, colour contrast,
              image alt text, text readability, and page structure—with clear,
              actionable steps to fix every issue.
            </p>

            {/* Primary URL Input & Scan Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-label="Website accessibility scanner"
              className="mt-8 max-w-2xl"
            >
              <label htmlFor="website-url-input" className="sr-only">
                Website URL
              </label>

              <div
                className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2 rounded-2xl bg-white border shadow-sm transition-colors ${
                  validationError
                    ? 'border-red-400 focus-within:border-red-500'
                    : 'border-sky-200 focus-within:border-sky-500'
                }`}
              >
                <div className="flex items-center gap-3 flex-1 px-3 min-w-0">
                  <Globe
                    className="w-5 h-5 text-sky-600 shrink-0"
                    aria-hidden="true"
                  />
                  <input
                    ref={urlInputRef}
                    id="website-url-input"
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    value={urlValue}
                    onChange={(e) => {
                      setUrlValue(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="Enter your website URL"
                    aria-invalid={Boolean(validationError)}
                    aria-describedby={
                      validationError ? 'url-validation-error' : 'url-helper-hint'
                    }
                    className="w-full py-2.5 text-base text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none min-w-0"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isScanning}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-sky-400 text-white text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                >
                  <span>{isScanning ? 'Scanning...' : 'Scan Website'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>

              {validationError ? (
                <div
                  id="url-validation-error"
                  role="alert"
                  className="mt-2.5 flex items-start gap-2 text-sm text-red-700"
                >
                  <AlertCircle
                    className="w-4 h-4 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{validationError}</span>
                </div>
              ) : (
                <p id="url-helper-hint" className="mt-2.5 text-xs sm:text-sm text-slate-500">
                  Example: <span className="font-mono text-slate-700">https://example.com</span>
                  {' · '}
                  Sample demonstration reports are shown when no live backend scanner is connected.
                </p>
              )}
            </form>

            {/* Quick Demonstration Presets */}
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="text-slate-500 font-medium">Try a sample audit:</span>
              {SAMPLE_DEMO_SITES.map((site) => (
                <button
                  key={site.url}
                  type="button"
                  onClick={() => handleSampleClick(site.url)}
                  className="text-sky-700 hover:text-sky-900 underline underline-offset-4 font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  {site.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Bespoke Architectural Studio Visual */}
          <div className="lg:col-span-5 flex">
            <div className="relative w-full rounded-2xl overflow-hidden border border-sky-100 bg-gradient-to-br from-sky-50 to-slate-100 shadow-sm min-h-[260px] lg:min-h-[380px]">
              {!imageLoadFailed ? (
                <img
                  src="/src/assets/images/accesscheck_studio_hero_1797343349488.jpg"
                  alt="Modern design studio desk displaying a clean white and light-blue website wireframe"
                  referrerPolicy="no-referrer"
                  onError={() => setImageLoadFailed(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
                    <SearchCheck className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="font-display font-semibold text-slate-900">
                    AccessCheck Visual Audit
                  </p>
                  <p className="text-sm text-slate-600 mt-1 max-w-xs">
                    Structured inspection across keyboard, contrast, alt text, readability, and landmarks.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
