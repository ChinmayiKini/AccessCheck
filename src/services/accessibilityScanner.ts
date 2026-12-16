import {
  ACCESSIBILITY_PARAMETERS,
  DEMO_SAMPLE_ISSUES,
  SEVERITY_META,
} from '../data/accessibilityParameters';
import type {
  AccessibilityIssue,
  AccessibilityParameterId,
  AccessibilityScannerProvider,
  AxeViolationRaw,
  IssueSeverity,
  ParameterSummary,
  ScanProgressUpdate,
  ScanResult,
} from '../types/accessibility';

const SCAN_STAGES = [
  'Validating website address and audit profile',
  'Inspecting keyboard navigation & focus order',
  'Evaluating colour contrast & text readability',
  'Checking image alt text & page landmark structure',
 'Compiling accessibility scan report',
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function buildScanSummary(
  normalizedUrl: string,
  displayHost: string,
  issues: AccessibilityIssue[],
  isDemoData: boolean,
  scannerModeLabel: string,
  demoNotice: string
): ScanResult {
  const severityCounts: Record<IssueSeverity, number> = {
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0,
  };

  for (const issue of issues) {
    severityCounts[issue.severity] += 1;
  }

  const totalDeduction =
    severityCounts.critical * 9 +
    severityCounts.serious * 5 +
    severityCounts.moderate * 3 +
    severityCounts.minor * 1;

 const overallScore = Math.max(24, Math.min(100, 100 - totalDeduction));

  const parameterSummaries: ParameterSummary[] = ACCESSIBILITY_PARAMETERS.map((param) => {
  const paramIssues = issues.filter((item) => item.parameter === param.id);

  const paramPenalty = paramIssues.reduce((acc, item) => {
    if (item.severity === 'critical') return acc + 26;
    if (item.severity === 'serious') return acc + 16;
    if (item.severity === 'moderate') return acc + 9;
    return acc + 4;
  }, 0);

  const score = Math.max(32, Math.min(100, 100 - paramPenalty));

  return {
    id: param.id,
    label: param.name,
    score,
    issueCount: paramIssues.length,
  };
});
  const sortedIssues = [...issues].sort(
    (a, b) => SEVERITY_META[a.severity].rank - SEVERITY_META[b.severity].rank
  );

  return {
    targetUrl: normalizedUrl,
    normalizedUrl,
    displayHost,
    scannedAt: new Date().toISOString(),
    overallScore,
    totalIssues: sortedIssues.length,
    severityCounts,
    parameterSummaries,
    issues: sortedIssues,
    isDemoData,
    scannerModeLabel,
    demoNotice,
  };
}

/**
 * Demonstration scanner used when no live backend axe-core endpoint is connected.
 * Deterministic per URL so repeated checks on the same URL feel consistent while
 * clearly signalling that results are sample demonstration data.
 */
export class DemoAccessibilityScanner implements AccessibilityScannerProvider {
  public readonly mode = 'demo' as const;

  public async scanUrl(
    normalizedUrl: string,
    displayHost: string,
    onProgress?: (progress: ScanProgressUpdate) => void
  ): Promise<ScanResult> {
    for (let i = 0; i < SCAN_STAGES.length; i += 1) {
      onProgress?.({
        stepIndex: i + 1,
        totalSteps: SCAN_STAGES.length,
        label: SCAN_STAGES[i],
      });
      await new Promise((resolve) => setTimeout(resolve, 260));
    }

    const seed = hashString(displayHost.toLowerCase());
    const selectedIssues = DEMO_SAMPLE_ISSUES.filter((_, index) => {
      // Always include at least 7 representative issues spanning all severities
      if (index < 4) return true;
      return (seed + index) % 5 !== 0;
    });

    return buildScanSummary(
      normalizedUrl,
      displayHost,
      selectedIssues,
      true,
      'Demonstration Data (Sample Audit)',
      `No live backend scanner is connected yet. The findings below are sample demonstration data tailored to illustrate how AccessCheck reports accessibility issues for ${displayHost}. Connect an axe-core backend endpoint at /api/scan to audit live pages.`
    );
  }
}

/**
 * Maps raw axe-core violations from a backend scanning service into AccessCheck's UI format.
 */

export function mapAxeViolationsToIssues(
  violations: AxeViolationRaw[]
): AccessibilityIssue[] {
 const inferParameter = (
  tags: string[],
  id: string
): AccessibilityParameterId => {
  const joined = `${id} ${tags.join(' ')}`.toLowerCase();

  if (joined.includes('contrast')) {
    return 'colour-contrast';
  }

  if (id === 'image-alt' || joined.includes('image-alt')) {
    return 'alt-text';
  }

  if (
    id === 'region' ||
    id === 'landmark-one-main' ||
    id === 'page-has-heading-one' ||
    id === 'heading-order' ||
    joined.includes('landmark') ||
    joined.includes('heading')
  ) {
    return 'page-structure';
  }

  if (
    joined.includes('keyboard') ||
    joined.includes('focus') ||
    joined.includes('tabindex')
  ) {
    return 'keyboard-navigation';
  }

  if (
    id === 'html-has-lang' ||
    id === 'link-name' ||
    id === 'document-title'
  ) {
    return 'text-readability';
  }

  return 'page-structure';
};
  const getRecommendation = (id: string): string => {
    const recommendations: Record<string, string> = {
      'image-alt':
        'Provide meaningful alternative text for informative images. For decorative images, use alt="". The description should explain the image purpose, not just its appearance.',
      'button-name':
        'Give every button an accessible name using visible text or an appropriate aria-label that describes its action.',
      'link-name':
        'Give every link descriptive text that explains its destination or purpose. Avoid unclear labels such as "click here".',
      'label':
        'Associate each form field with a visible label using matching for and id attributes, or provide another suitable accessible name.',
      'html-has-lang':
        'Add a valid lang attribute to the html element so assistive technologies can identify the page language.',
      'document-title':
        'Give the page a descriptive title inside the title element.',
      'landmark-one-main':
        'Add one main landmark around the primary content of the page.',
      'region':
        'Place page content inside appropriate semantic landmarks such as main, nav, and header.',
      'heading-order':
        'Organise headings in a logical hierarchy. Use heading levels according to the content structure, not just their visual size.',
        'page-has-heading-one':
  'Add a clear level-one heading (h1) that describes the main topic of the page. Each page should have a meaningful primary heading.',
      'color-contrast':
  'Increase the contrast between the text and its background. For example, the detected white text (#ffffff) on blue (#2884ca) has a contrast ratio of 4:1. Use a darker background or a suitable darker text colour to achieve at least 4.5:1 for normal text and 3:1 for large text.',
  'label-content-name-mismatch':
  'Make sure the accessible name includes the visible link text. If the visible text already describes the link, remove the unnecessary aria-label or change it to match the visible text.',
  'nested-interactive':
  'Avoid placing links, buttons, or other focusable controls inside an element with role="button". Use a real button for the menu trigger and keep interactive menu items separate from that button.',
    };

    return recommendations[id] ||
      'Review the affected element and the axe-core failure details below. Correct the underlying HTML or CSS issue, then run the scan again.';
  };

  const getCodeAfter = (id: string): string | undefined => {
    const examples: Record<string, string> = {
      'image-alt':
        '<!-- Replace the example text with a description of the actual image -->\n<img src="image.jpg" alt="Describe the purpose of this image">',
      'button-name':
        '<button type="button">Save changes</button>',
      'link-name':
        '<a href="/accessibility-report">Read the accessibility report</a>',
      'label':
        '<label for="email">Email address</label>\n<input id="email" type="email">',
      'html-has-lang':
        '<html lang="en">',
      'document-title':
        '<head>\n  <title>About Us - Example Website</title>\n</head>',
      'landmark-one-main':
        '<main>\n  <!-- Place the primary page content here -->\n</main>',
      'region':
        '<main>\n  <!-- Place meaningful page content inside a landmark -->\n</main>',
      'page-has-heading-one':
  '<h1>Welcome to Our Website</h1>',
      'color-contrast':
  '/* Example: use white text on a darker blue background */\na[href^="mailto:"] {\n  color: #ffffff;\n  background-color: #005580;\n}',
  'nested-interactive':
  '<!-- Keep the menu trigger separate from the menu items -->\n<button type="button" aria-haspopup="menu" aria-expanded="false">\n  Open menu\n</button>\n<nav aria-label="Main menu">\n  <a href="/admission">Admissions</a>\n</nav>',
    };

    return examples[id];
  };

  return violations.map((v) => ({
    id: v.id,
    title: v.help,
    severity: v.impact ?? 'moderate',
    parameter: inferParameter(v.tags, v.id),
    description: v.description,
    recommendation:
      getRecommendation(v.id) +
      (v.nodes[0]?.failureSummary
        ? '\n\nDetected details: ' + v.nodes[0].failureSummary
        : ''),
  wcagReference: (() => {
  const wcagTag = v.tags.find((tag) => /^wcag\d{3,4}$/.test(tag));

  if (!wcagTag || !v.helpUrl) return undefined;

  const digits = wcagTag.replace('wcag', '');

  const criterion =
    digits.length === 3
      ? `${digits[0]}.${digits[1]}.${digits[2]}`
      : `${digits[0]}.${digits[1]}.${digits.slice(2)}`;

  return {
    code: criterion,
    name: v.help,
    level: v.tags.some((tag) => tag.includes('aa')) ? 'AA' : 'A',
    url: v.helpUrl,
  };
})(),
    affectedElement: v.nodes[0]?.target.join(' '),
    codeBefore: v.nodes[0]?.html,
    codeAfter: getCodeAfter(v.id),
    occurrences: Math.max(1, v.nodes.length),
  }));
}


/**
 * Ready-to-connect backend adapter for a Node/Express + Playwright/Puppeteer + axe-core service.
 * Expects POST /api/scan { url: string } -> { violations: AxeViolationRaw[] }.
 */
export class AxeBackendScanner implements AccessibilityScannerProvider {
  public readonly mode = 'axe-backend' as const;
  private readonly endpoint: string;

 constructor(
  endpoint = `${import.meta.env.VITE_API_BASE_URL || ''}/api/scan`
) {
    this.endpoint = endpoint;
  }

  public async scanUrl(
    normalizedUrl: string,
    displayHost: string,
    onProgress?: (progress: ScanProgressUpdate) => void
  ): Promise<ScanResult> {
    onProgress?.({
      stepIndex: 1,
      totalSteps: 2,
      label: `Requesting live axe-core scan for ${displayHost}`,
    });

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: normalizedUrl }),
    });

    if (!response.ok) {
  let errorMessage = 'Unable to scan this website. Please try again later.';

  try {
    const errorPayload = await response.json() as { error?: string };

    if (errorPayload.error) {
      errorMessage = errorPayload.error;
    }
  } catch {
    // Keep the default error message if the response is not valid JSON.
  }

  throw new Error(errorMessage);
}

    const payload = (await response.json()) as { violations: AxeViolationRaw[] };

    onProgress?.({
      stepIndex: 2,
      totalSteps: 2,
      label: 'Formatting axe-core audit results',
    });

    const issues = mapAxeViolationsToIssues(payload.violations || []);

    return buildScanSummary(
      normalizedUrl,
      displayHost,
      issues,
      false,
      'Live axe-core Scan',
      `Live accessibility scan completed for ${displayHost} using axe-core.`
    );
  }
}

// Active scanner instance. Swap to new AxeBackendScanner('/api/scan') once backend is attached.
export const accessibilityScanner: AccessibilityScannerProvider = new AxeBackendScanner();