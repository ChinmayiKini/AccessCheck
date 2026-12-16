export type IssueSeverity = 'critical' | 'serious' | 'moderate' | 'minor';

export type AccessibilityParameterId =
  | 'keyboard-navigation'
  | 'colour-contrast'
  | 'alt-text'
  | 'text-readability'
  | 'page-structure';

export interface WcagReference {
  code: string;
  name: string;
  level: 'A' | 'AA' | 'AAA';
  url: string;
}

export interface AccessibilityIssue {
  id: string;
  title: string;
  severity: IssueSeverity;
  parameter: AccessibilityParameterId;
  description: string;
  recommendation: string;
  wcagReference?: WcagReference;
  affectedElement?: string;
  codeBefore?: string;
  codeAfter?: string;
  occurrences: number;
}

export interface ParameterSummary {
  id: AccessibilityParameterId;
  label: string;
  score: number;
  issueCount: number;
 
}

export interface ScanResult {
  targetUrl: string;
  normalizedUrl: string;
  displayHost: string;
  scannedAt: string;
  overallScore: number;
  totalIssues: number;
  severityCounts: Record<IssueSeverity, number>;
  parameterSummaries: ParameterSummary[];
  issues: AccessibilityIssue[];
  isDemoData: boolean;
  scannerModeLabel: string;
  demoNotice: string;
}

export interface ScanProgressUpdate {
  stepIndex: number;
  totalSteps: number;
  label: string;
}

export interface AccessibilityScannerProvider {
  readonly mode: 'demo' | 'axe-backend';
  scanUrl(
    normalizedUrl: string,
    displayHost: string,
    onProgress?: (progress: ScanProgressUpdate) => void
  ): Promise<ScanResult>;
}

/**
 * Standard axe-core violation shape returned by a backend Node/Playwright + axe-core service.
 * Kept here so a live /api/scan integration maps directly into AccessCheck's ScanResult.
 */
export interface AxeViolationRaw {
  id: string;
  impact?: 'critical' | 'serious' | 'moderate' | 'minor' | null;
  help: string;
  description: string;
  helpUrl?: string;
  tags: string[];
  nodes: Array<{
    html: string;
    target: string[];
    failureSummary?: string;
  }>;
}
