import { jsPDF } from 'jspdf';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Download,
  ExternalLink,
  Info,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import {
  ACCESSIBILITY_PARAMETERS,
  SEVERITY_META,
} from '../data/accessibilityParameters';
import type {
  AccessibilityIssue,
  AccessibilityParameterId,
  IssueSeverity,
  ScanResult,
} from '../types/accessibility';
import { validateWebsiteUrl } from '../utils/urlValidation';


interface ScanResultsDashboardProps {
  result: ScanResult;
  onBackHome: () => void;
  onRescanUrl: (normalizedUrl: string, displayHost: string) => void;
}

const SEVERITY_ORDER: IssueSeverity[] = [
  'critical',
  'serious',
  'moderate',
  'minor',
];

function SeverityIcon({
  severity,
  className = 'w-4 h-4',
}: {
  severity: IssueSeverity;
  className?: string;
}) {
  if (severity === 'critical') {
    return <ShieldAlert className={className} aria-hidden="true" />;
  }
  if (severity === 'serious') {
    return <AlertTriangle className={className} aria-hidden="true" />;
  }
  if (severity === 'moderate') {
    return <AlertCircle className={className} aria-hidden="true" />;
  }
  return <Info className={className} aria-hidden="true" />;
}

function ScoreGauge({ score }: { score: number }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const scoreTone =
    score >= 85
      ? { stroke: '#0284C7', label: 'Fewer Issues Detected', text: 'text-sky-700' }
      : score >= 65
        ? { stroke: '#D97706', label: 'Needs Improvement', text: 'text-amber-700' }
        : { stroke: '#DC2626', label: 'Significant Barriers', text: 'text-red-700' };

  return (
    <div className="flex items-center gap-5">
      <div className="relative w-28 h-28 shrink-0">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 104 104" aria-hidden="true">
          <circle
            cx="52"
            cy="52"
            r={radius}
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="9"
          />
          <circle
            cx="52"
            cy="52"
            r={radius}
            fill="none"
            stroke={scoreTone.stroke}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-bold text-slate-900 tabular-nums leading-none">
            {score}
          </span>
          <span className="text-xs text-slate-500 mt-1 tabular-nums">/ 100</span>
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-slate-500">Overall Score</p>
        <p className={`font-display text-lg font-bold mt-0.5 ${scoreTone.text}`}>
          {scoreTone.label}
        </p>
        <p className="text-xs text-slate-600 mt-1 max-w-[200px]">
         An indicative score based on issues detected by automated checks. This is not a WCAG compliance score.
        </p>
      </div>
    </div>
  );
}

function IssueCard({ issue }: { issue: AccessibilityIssue }) {
  const [showCode, setShowCode] = useState(false);
  const severityInfo = SEVERITY_META[issue.severity];
  const parameterInfo = ACCESSIBILITY_PARAMETERS.find(
    (p) => p.id === issue.parameter
  );

  return (
    <article className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold ${severityInfo.badgeClasses}`}
          >
            <SeverityIcon severity={issue.severity} className="w-3.5 h-3.5" />
            <span>{severityInfo.label}</span>
          </span>

          <span className="font-medium text-slate-700">
            {parameterInfo?.name ?? issue.parameter}
          </span>

          {issue.wcagReference && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono text-xs text-slate-600">
                {issue.wcagReference.code} ({issue.wcagReference.level})
                </span>
            </>
          )}

          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-500 tabular-nums">
            {issue.occurrences} {issue.occurrences === 1 ? 'element' : 'elements'}
          </span>
        </div>

        {issue.wcagReference && (
          <a
            href={issue.wcagReference.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-900 hover:underline whitespace-nowrap shrink-0"
          >
            <span>{issue.wcagReference.code}: {issue.wcagReference.name}</span>
           
          </a>
        )}
      </div>

      <h3 className="mt-3.5 font-display text-lg font-semibold text-slate-900">
        {issue.title}
      </h3>

      <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
        {issue.description}
      </p>

      {issue.affectedElement && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-slate-500">Affected selector:</span>
          <code className="font-mono bg-slate-100 text-slate-800 px-2 py-1 rounded-md break-all">
            {issue.affectedElement}
          </code>
        </div>
      )}

      <div className="mt-4 rounded-xl bg-sky-50/70 border border-sky-100 p-4">
        <p className="text-xs font-semibold text-sky-900">
          Recommended Correction
        </p>
        <p className="mt-1 text-sm text-slate-700 leading-relaxed">
          {issue.recommendation}
        </p>
      </div>

      {(issue.codeBefore || issue.codeAfter) && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowCode((prev) => !prev)}
            aria-expanded={showCode}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
          >
            <Code2 className="w-4 h-4" aria-hidden="true" />
            <span>
              {showCode ? 'Hide code example' : 'View before & after code example'}
            </span>
            {showCode ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {showCode && (
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              {issue.codeBefore && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 overflow-x-auto">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Problematic Markup
                  </p>
                  <pre className="font-mono text-xs text-slate-800 whitespace-pre-wrap break-words">
                    {issue.codeBefore}
                  </pre>
                </div>
              )}
              {issue.codeAfter && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-3.5 overflow-x-auto">
                  <p className="text-xs font-semibold text-sky-900 mb-2">
                    Accessible Fix
                  </p>
                  <pre className="font-mono text-xs text-slate-900 whitespace-pre-wrap break-words">
                    {issue.codeAfter}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function ScanResultsDashboard({
  result,
  onBackHome,
  onRescanUrl,
}: ScanResultsDashboardProps) {
  const [selectedSeverity, setSelectedSeverity] = useState<
    IssueSeverity | 'all'
  >('all');
  const [selectedParameter, setSelectedParameter] = useState<
    AccessibilityParameterId | 'all'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickUrl, setQuickUrl] = useState(result.targetUrl);
  const [quickUrlError, setQuickUrlError] = useState<string | null>(null);

  const filteredIssues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return result.issues.filter((issue) => {
      if (selectedSeverity !== 'all' && issue.severity !== selectedSeverity) {
        return false;
      }
      if (selectedParameter !== 'all' && issue.parameter !== selectedParameter) {
        return false;
      }
      if (query) {
        const haystack = [
          issue.title,
          issue.description,
          issue.recommendation,
          issue.wcagReference?.code ?? '',
          issue.wcagReference?.name ?? '',
          issue.affectedElement ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [result.issues, selectedSeverity, selectedParameter, searchQuery]);

  const handleQuickScanSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateWebsiteUrl(quickUrl);
    if (!validation.isValid || !validation.normalizedUrl || !validation.displayHost) {
      setQuickUrlError(validation.error ?? 'Please enter a valid URL.');
      return;
    }
    setQuickUrlError(null);
    onRescanUrl(validation.normalizedUrl, validation.displayHost);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `accesscheck-${result.displayHost}-report.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

const handleDownloadPdf = () => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 20;

  let y = margin;

  const checkSpace = (height: number) => {
    if (y + height > bottomLimit) {
      doc.addPage();
      y = margin;
    }
  };

  const addHeading = (heading: string) => {
    checkSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(20, 65, 100);
    doc.text(heading, margin, y);
    y += 8;
  };

  const addField = (label: string, value: string) => {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    const labelLines = doc.splitTextToSize(
      `${label}:`,
      contentWidth
    );

    doc.setFont('helvetica', 'normal');
    const valueLines = doc.splitTextToSize(
      value || 'Not available',
      contentWidth
    );

    const totalHeight =
      (labelLines.length + valueLines.length) * 4.5 + 3;

    checkSpace(totalHeight);

    doc.setFont('helvetica', 'bold');
    doc.text(labelLines, margin, y);
    y += labelLines.length * 4.5;

    doc.setFont('helvetica', 'normal');
    doc.text(valueLines, margin, y);
    y += valueLines.length * 4.5 + 3;
  };

  // Report title
  doc.setFillColor(15, 55, 85);
  doc.rect(0, 0, pageWidth, 35, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('AccessCheck', margin, 16);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Website Accessibility Report', margin, 25);

  y = 45;

  // Website information
  addHeading('Scan Information');
  addField('Website', result.targetUrl);
  addField('Scan date', new Date(result.scannedAt).toLocaleString());
  addField('Scan type', result.scannerModeLabel);

  // Overall score
  addHeading('Overall Result');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(20, 100, 145);
  doc.text(`${result.overallScore}/100`, margin, y);
  y += 9;

  addField(
    'Total issues detected',
    String(result.totalIssues)
  );

  addField(
    'Score explanation',
    'An indicative score based on issues detected by automated checks. This is not a WCAG compliance score.'
  );

  // Severity summary
  addHeading('Issue Severity Summary');
  addField('Critical', String(result.severityCounts.critical));
  addField('Serious', String(result.severityCounts.serious));
  addField('Moderate', String(result.severityCounts.moderate));
  addField('Minor', String(result.severityCounts.minor));

  // Accessibility categories
  addHeading('Accessibility Parameter Summary');

  result.parameterSummaries.forEach((parameter) => {
    addField(
      parameter.label,
      `${parameter.score}/100 - ${parameter.issueCount} issue(s) detected`
    );
  });

  // Individual issues
  addHeading('Detailed Accessibility Findings');

  if (result.issues.length === 0) {
    addField(
      'Result',
      'No automated issues detected in the checks performed.'
    );
    addField(
      'Important note',
      'This does not guarantee full WCAG compliance. Manual accessibility testing is still recommended.'
    );
  } else {
   result.issues.forEach((issue, index) => {
  doc.addPage();
  y = margin;

  addHeading(`Finding ${index + 1}: ${issue.title}`);

      addField('Severity', issue.severity.toUpperCase());
      addField('Category', issue.parameter);
      addField('Description', issue.description);
      addField('Recommendation', issue.recommendation);
      addField(
        'WCAG reference',
        issue.wcagReference
          ? `${issue.wcagReference.code} - ${issue.wcagReference.name} (Level ${issue.wcagReference.level})`
          : 'No specific WCAG criterion reference assigned'
      );
      addField(
        'Affected element',
        issue.affectedElement || 'Not available'
      );
      addField('Occurrences', String(issue.occurrences));

      if (issue.codeBefore) {
        addField('Example of affected code', issue.codeBefore);
      }

      if (issue.codeAfter) {
        addField('Suggested code example', issue.codeAfter);
      }
    });
  }

  // Footer and page numbers
  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(110, 110, 110);

    doc.text(
      'Automated results do not guarantee full WCAG compliance.',
      margin,
      pageHeight - 10
    );

    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - margin,
      pageHeight - 10,
      { align: 'right' }
    );
  }

  doc.save(`accesscheck-${result.displayHost}-report.pdf`);
};


  const formattedDate = new Date(result.scannedAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="bg-sky-50/35 min-h-[82vh] pb-20">
      {/* Top Action & Quick Re-scan Strip */}
      <div className="bg-white border-b border-sky-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Home</span>
            </button>

            <span aria-hidden="true" className="text-slate-300">
              /
            </span>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {result.displayHost}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <form
              onSubmit={handleQuickScanSubmit}
              noValidate
              className="flex items-center gap-2"
            >
              <label htmlFor="quick-rescan-input" className="sr-only">
                Scan another website URL
              </label>
              <input
                id="quick-rescan-input"
                type="url"
                value={quickUrl}
                onChange={(e) => {
                  setQuickUrl(e.target.value);
                  if (quickUrlError) setQuickUrlError(null);
                }}
                placeholder="Enter your website URL"
                className="w-full sm:w-64 px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-sky-500 focus:outline-none bg-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Re-scan
              </button>
            </form>

           
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:border-sky-300 bg-white text-slate-700 hover:text-sky-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:border-sky-300 bg-white text-slate-700 hover:text-sky-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download PDF</span>
            </button>

          </div>
        </div>
        {quickUrlError && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-3">
            <p role="alert" className="text-xs text-red-700">
              {quickUrlError}
            </p>
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Transparent Demonstration Data Notice */}
        {result.isDemoData && (
          <section
            aria-label="Demonstration data notice"
            className="rounded-2xl border border-sky-200 bg-sky-50 p-4 sm:p-5 flex items-start gap-3.5"
          >
            <Info
              className="w-5 h-5 text-sky-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-sm text-slate-700 leading-relaxed">
              <p className="font-semibold text-slate-900">
                Demonstration Data — No Live Website Scanned
              </p>
              <p className="mt-1">{result.demoNotice}</p>
            </div>
          </section>
        )}

        {/* Executive Overview: Score + Total Issues + 4 Severity Counts */}
        <section aria-labelledby="summary-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <h1
                id="summary-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-slate-900"
              >
                Accessibility Report
              </h1>
              <p className="mt-1 text-sm text-slate-600 flex flex-wrap items-center gap-2">
                <span className="font-mono text-slate-800 break-all">
                  {result.normalizedUrl}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{formattedDate}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-medium text-sky-800">
                  {result.scannerModeLabel}
                </span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Overall Accessibility Score Card */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
              <ScoreGauge score={result.overallScore} />
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                <span className="text-slate-600">Total issues detected</span>
                <span className="font-display text-lg font-bold text-slate-900 tabular-nums">
                  {result.totalIssues}
                </span>
              </div>
            </div>

            {/* 4 Severity Cards (Critical, Serious, Moderate, Minor) */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {SEVERITY_ORDER.map((severity) => {
                const meta = SEVERITY_META[severity];
                const count = result.severityCounts[severity];
                const isSelected = selectedSeverity === severity;

                return (
                  <button
                    key={severity}
                    type="button"
                    onClick={() =>
                      setSelectedSeverity((prev) =>
                        prev === severity ? 'all' : severity
                      )
                    }
                    aria-pressed={isSelected}
                    className={`text-left rounded-2xl border p-5 transition-colors flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50 border-sky-400'
                        : 'bg-white border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-md border ${meta.badgeClasses}`}
                      >
                        <SeverityIcon severity={severity} className="w-3.5 h-3.5" />
                        <span>{meta.label}</span>
                      </span>
                    </div>

                    <div className="mt-5">
                      <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                        {count}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {count === 1 ? 'issue found' : 'issues found'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Five Accessibility Parameters Breakdown */}
        <section aria-labelledby="parameter-breakdown-heading">
          <div className="flex items-center justify-between gap-4 mb-3">
            <h2
              id="parameter-breakdown-heading"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Breakdown by Parameter
            </h2>
            {selectedParameter !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedParameter('all')}
                className="text-xs font-medium text-sky-700 hover:text-sky-900 underline cursor-pointer"
              >
                Show all parameters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {result.parameterSummaries.map((summary) => {
              const isSelected = selectedParameter === summary.id;
              return (
                <button
                  key={summary.id}
                  type="button"
                  onClick={() =>
                    setSelectedParameter((prev) =>
                      prev === summary.id ? 'all' : summary.id
                    )
                  }
                  aria-pressed={isSelected}
                  className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50 border-sky-400'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-800 leading-snug">
                    {summary.label}
                  </p>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                      {summary.score}/100
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {summary.issueCount}{' '}
                      {summary.issueCount === 1 ? 'issue' : 'issues'}
                    </span>
                  </div>
                  <div className="mt-2 w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-sky-600 rounded-full"
                      style={{ width: `${summary.score}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Detected Issues & Recommendations List */}
        <section aria-labelledby="issues-list-heading">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
            <div>
              <h2
                id="issues-list-heading"
                className="font-display text-xl font-bold text-slate-900"
              >
                Detected Issues & Recommended Corrections
              </h2>
              <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
                Showing {filteredIssues.length} of {result.issues.length} findings
              </p>
            </div>

            {/* Interactive Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Segmented Severity Tabs */}
              <div
                role="group"
                aria-label="Filter issues by severity"
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto"
              >
                <button
                  type="button"
                  onClick={() => setSelectedSeverity('all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedSeverity === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All
                </button>
                {SEVERITY_ORDER.map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSelectedSeverity(sev)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedSeverity === sev
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {SEVERITY_META[sev].label}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="issue-search-input" className="sr-only">
                  Search issues or WCAG reference
                </label>
                <input
                  id="issue-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search issues or WCAG..."
                  className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none bg-white"
                />
              </div>
            </div>
          </div>

          
{filteredIssues.length === 0 ? (
  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
    <CheckCircle2
      className="w-8 h-8 text-sky-600 mx-auto"
      aria-hidden="true"
    />
    <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
      {result.issues.length === 0
        ? 'No automated issues detected'
        : 'No issues match your current filters'}
    </h3>
    <p className="mt-1 text-sm text-slate-600 max-w-xl mx-auto">
      {result.issues.length === 0
        ? 'The automated scan did not identify any issues in the checks performed. This does not guarantee full WCAG compliance. Manual accessibility testing is still recommended.'
        : 'Try changing your severity, parameter, or keyword filters to see other findings.'}
    </p>
    {result.issues.length > 0 && (
      <button
        type="button"
        onClick={() => {
          setSelectedSeverity('all');
          setSelectedParameter('all');
          setSearchQuery('');
        }}
        className="mt-4 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition-colors cursor-pointer"
      >
        Reset filters
      </button>
    )}
  </div>
) : (

            <div className="space-y-4">
              {filteredIssues.map((issue) => (
                <IssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

