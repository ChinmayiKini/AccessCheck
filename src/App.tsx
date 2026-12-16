import { AlertCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { AboutContactFooter } from './components/AboutContactFooter';
import { Header } from './components/Header';
import { HeroScanner } from './components/HeroScanner';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ParametersSection } from './components/ParametersSection';
import { ScanLoadingView } from './components/ScanLoadingView';
import { ScanResultsDashboard } from './components/ScanResultsDashboard';
import { accessibilityScanner } from './services/accessibilityScanner';
import type { ScanProgressUpdate, ScanResult } from './types/accessibility';

type AppView = 'home' | 'scanning' | 'results';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [scanTargetHost, setScanTargetHost] = useState<string>('');
  const [scanProgress, setScanProgress] = useState<ScanProgressUpdate>({
    stepIndex: 1,
    totalSteps: 5,
    label: 'Validating website address and audit profile',
  });
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const urlInputRef = useRef<HTMLInputElement | null>(null);

  const handleRunScan = async (normalizedUrl: string, displayHost: string) => {
    setScanError(null);
    setScanTargetHost(displayHost);
    setScanProgress({
      stepIndex: 1,
      totalSteps: 5,
      label: 'Validating website address and audit profile',
    });
    setView('scanning');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const result = await accessibilityScanner.scanUrl(
        normalizedUrl,
        displayHost,
        (progress) => setScanProgress(progress)
      );
      setScanResult(result);
      setView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to complete the accessibility scan.';
      setScanError(message);
      setView('home');
    }
  };

  const handleNavigateHomeSection = (sectionId: string) => {
    const scrollToTarget = () => {
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (view !== 'home') {
      setView('home');
      requestAnimationFrame(() => {
        setTimeout(scrollToTarget, 60);
      });
    } else {
      scrollToTarget();
    }
  };

  const handleStartNewScan = () => {
    if (view !== 'home') {
      setView('home');
      requestAnimationFrame(() => {
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          urlInputRef.current?.focus();
        }, 60);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      urlInputRef.current?.focus();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header
        currentView={view === 'results' ? 'results' : 'home'}
        onNavigateHomeSection={handleNavigateHomeSection}
        onStartNewScan={handleStartNewScan}
      />

      <main id="main-content" className="flex-1">
        {scanError && view === 'home' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 flex items-start gap-2.5 text-sm text-red-800"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{scanError}</span>
            </div>
          </div>
        )}

        {view === 'home' && (
          <>
            <HeroScanner
              urlInputRef={urlInputRef}
              isScanning={false}
              onScanSubmit={handleRunScan}
            />
            <HowItWorksSection />
            <ParametersSection />
            <AboutContactFooter
              onNavigateHomeSection={handleNavigateHomeSection}
            />
          </>
        )}

        {view === 'scanning' && (
          <ScanLoadingView
            targetHost={scanTargetHost}
            progress={scanProgress}
          />
        )}

        {view === 'results' && scanResult && (
          <>
            <ScanResultsDashboard
              result={scanResult}
              onBackHome={() => handleNavigateHomeSection('home')}
              onRescanUrl={handleRunScan}
            />
            <footer className="border-t border-sky-100 bg-white py-8">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-slate-600">
                <span>
                  <strong className="font-display text-slate-900">
                    AccessCheck
                  </strong>
                  {' · '}
                  Website Accessibility Checker
                </span>
                <span>
                  Live accessibility analysis powered by axe-core. Automated results do not guarantee full WCAG compliance.
                 </span>
              </div>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
