import type {
  AccessibilityIssue,
  AccessibilityParameterId,
  IssueSeverity,
} from '../types/accessibility';

export interface ParameterDefinition {
  id: AccessibilityParameterId;
  indexLabel: string;
  name: string;
  wcagSummary: string;
  shortDescription: string;
  impactDetail: string;
  examplesChecked: string[];
}

export const ACCESSIBILITY_PARAMETERS: ParameterDefinition[] = [
  {
    id: 'keyboard-navigation',
    indexLabel: '01',
    name: 'Keyboard Navigation',
    wcagSummary: 'WCAG 2.1.1 · 2.4.7 · Level A / AA',
    
shortDescription:
  'Identifies selected keyboard accessibility issues through automated checks. Full keyboard operation and focus visibility require manual testing.',
impactDetail:
  'Supports people with motor impairments and users who rely on keyboards or assistive technologies.',
examplesChecked: [
  'Selected keyboard-related accessibility rules',
  'Potentially inaccessible interactive elements',
  'Manual review of tab order and keyboard operation',
],

  },
  {
    id: 'colour-contrast',
    indexLabel: '02',
    name: 'Colour Contrast',
    wcagSummary: 'WCAG 1.4.3 · 1.4.11 · Level AA',
    
shortDescription:
  'Checks text and interface colour contrast against applicable automated accessibility rules.',
impactDetail:
  'Helps improve content visibility for people with low vision, colour-vision deficiency, and users viewing screens in bright conditions.',
examplesChecked: [
  'Text contrast ratios',
  'Foreground and background colour combinations',
  'Selected interface component contrast',
],

  },
  {
    id: 'alt-text',
    indexLabel: '03',
    name: 'Alternative Text for Images',
    wcagSummary: 'WCAG 1.1.1 · Level A',
    
shortDescription:
  'Identifies images with missing or potentially insufficient text alternatives. Whether the description is meaningful requires manual review.',
impactDetail:
  'Helps screen-reader users understand meaningful visual information through appropriate text alternatives.',
examplesChecked: [
  'Missing alt attributes',
  'Empty alternative text',
  'Accessible image and graphic descriptions (manual review)',
],

  },
  {
    id: 'text-readability',
    indexLabel: '04',
    name: 'Text Readability',
    wcagSummary: 'WCAG 1.4.4 · 1.4.12 · 3.1.1 · Level AA',
    
shortDescription:
  'Checks selected text-related accessibility rules. Font readability, text spacing and overall comprehension require manual review.',
impactDetail:
  'Helps improve reading comfort and supports users who rely on browser zoom, screen magnifiers, and clear text presentation.',
examplesChecked: [
  'Page language declaration',
  'Accessible link names',
  'Text spacing and readability (manual review)',
],

  },
  {
    id: 'page-structure',
    indexLabel: '05',
    name: 'Page Structure',
    wcagSummary: 'WCAG 1.3.1 · 2.4.1 · Level A',
    
shortDescription:
  'Identifies selected structural issues involving headings, landmarks and form labels to help improve page navigation.',
impactDetail:
  'Helps screen-reader users navigate page sections and understand the relationships between content and form controls.',
examplesChecked: [
  'Main and navigation landmarks',
  'Heading structure',
  'Form label associations',
],

  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Enter Your Website URL',
    description:
      'Paste any public webpage address into AccessCheck. We validate the format immediately so you know the target is ready.',
  },
  {
    step: '02',
    title: 'Run Parameter Checks',
    description:
      'Our modular audit engine evaluates five core accessibility areas aligned with WCAG guidelines—designed to connect directly with axe-core on the backend.',
  },
  {
    step: '03',
    title: 'Review Prioritised Fixes',
    description:
      'Inspect an overall score, severity breakdown, plain-language issue descriptions, WCAG references, and copy-ready code corrections.',
  },
];

export const SEVERITY_META: Record<
  IssueSeverity,
  {
    label: string;
    rank: number;
    description: string;
    badgeClasses: string;
    dotColor: string;
  }
> = {
  critical: {
    label: 'Critical',
    rank: 1,
    description: 'Blocks assistive technology or keyboard users from completing key tasks.',
    badgeClasses: 'bg-red-50 text-red-800 border-red-200',
    dotColor: '#DC2626',
  },
  serious: {
    label: 'Serious',
    rank: 2,
    description: 'Creates significant barriers that degrade comprehension or navigation.',
    badgeClasses: 'bg-amber-50 text-amber-800 border-amber-200',
    dotColor: '#D97706',
  },
  moderate: {
    label: 'Moderate',
    rank: 3,
    description: 'Causes friction for some users and should be resolved in upcoming updates.',
    badgeClasses: 'bg-sky-50 text-sky-800 border-sky-200',
    dotColor: '#0284C7',
  },
  minor: {
    label: 'Minor',
    rank: 4,
    description: 'Low-impact polish opportunity for stronger semantic clarity.',
    badgeClasses: 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: '#475569',
  },
};

export const DEMO_SAMPLE_ISSUES: AccessibilityIssue[] = [
  {
    id: 'demo-kb-focus-outline',
    title: 'Interactive navigation links suppress visible keyboard focus indicator',
    severity: 'critical',
    parameter: 'keyboard-navigation',
    description:
      'Global CSS removes the browser focus outline without providing a high-contrast replacement, leaving keyboard-only users unable to tell which link or button is active.',
    recommendation:
      'Remove outline: none and apply a distinct :focus-visible outline with at least a 3:1 contrast ratio against adjacent colours.',
    wcagReference: {
      code: '2.4.7',
      name: 'Focus Visible',
      level: 'AA',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html',
    },
    affectedElement: 'header nav a, button.primary-cta',
    codeBefore: 'a:focus, button:focus {\n  outline: none;\n}',
    codeAfter:
      'a:focus-visible, button:focus-visible {\n  outline: 2px solid #0284c7;\n  outline-offset: 2px;\n}',
    occurrences: 6,
  },
  {
    id: 'demo-alt-missing-hero',
    title: 'Informative product and banner images are missing alternative text',
    severity: 'critical',
    parameter: 'alt-text',
    description:
      'Screen readers announce the raw image filename or skip visual context entirely when <img> elements lack an alt attribute.',
    recommendation:
      'Add a concise alt attribute describing the purpose of each meaningful image, or set alt="" for purely decorative graphics.',
    wcagReference: {
      code: '1.1.1',
      name: 'Non-text Content',
      level: 'A',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html',
    },
    affectedElement: 'img.feature-banner, section.overview img',
    codeBefore: '<img src="/media/workflow-diagram.png" class="feature-banner" />',
    codeAfter:
      '<img src="/media/workflow-diagram.png" alt="Three-step customer onboarding workflow diagram" class="feature-banner" />',
    occurrences: 3,
  },
  {
    id: 'demo-contrast-muted-copy',
    title: 'Body copy and secondary labels fall below 4.5:1 colour contrast ratio',
    severity: 'serious',
    parameter: 'colour-contrast',
    description:
      'Light slate text (#94A3B8) on a white background (#FFFFFF) measures 2.56:1, making descriptions difficult to read for users with low vision or on dim displays.',
    recommendation:
      'Darken body and helper text to #475569 (7.5:1 on white) or #334155 (10.7:1 on white) to comfortably exceed WCAG AA requirements.',
    wcagReference: {
      code: '1.4.3',
      name: 'Contrast (Minimum)',
      level: 'AA',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html',
    },
    affectedElement: 'p.card-subtitle, footer .muted-note',
    codeBefore: '<p class="text-slate-400">Updated weekly for subscribers.</p>',
    codeAfter: '<p class="text-slate-600">Updated weekly for subscribers.</p>',
    occurrences: 9,
  },
  {
    id: 'demo-structure-form-labels',
    title: 'Newsletter and search inputs rely solely on placeholder text without labels',
    severity: 'serious',
    parameter: 'page-structure',
    description:
      'Placeholder attributes disappear as soon as a user starts typing and are not consistently exposed as accessible names by all assistive technologies.',
    recommendation:
      'Associate a visible <label for="..."> element with every form control, or provide an explicit aria-label when space is constrained.',
    wcagReference: {
      code: '1.3.1',
      name: 'Info and Relationships',
      level: 'A',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html',
    },
    affectedElement: 'form.newsletter input[type="email"]',
    codeBefore: '<input type="email" placeholder="Enter your email" />',
    codeAfter:
      '<label for="newsletter-email">Email address</label>\n<input id="newsletter-email" type="email" placeholder="you@company.com" />',
    occurrences: 2,
  },
  {
    id: 'demo-kb-div-button',
    title: 'Clickable card trigger implemented as a <div> instead of a native <button>',
    severity: 'serious',
    parameter: 'keyboard-navigation',
    description:
      'Using a non-semantic <div> with an onclick handler prevents keyboard users from focusing or activating the control using Enter or Space.',
    recommendation:
      'Replace clickable <div> elements with semantic <button type="button"> or <a href="..."> elements so keyboard and screen-reader behaviour is built in.',
    wcagReference: {
      code: '2.1.1',
      name: 'Keyboard',
      level: 'A',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html',
    },
    affectedElement: 'div.accordion-trigger',
    codeBefore: '<div class="accordion-trigger" onclick="togglePanel()">Show details</div>',
    codeAfter:
      '<button type="button" class="accordion-trigger" aria-expanded="false">Show details</button>',
    occurrences: 4,
  },
  {
    id: 'demo-readability-vague-links',
    title: 'Multiple links use generic "Read more" text without surrounding context',
    severity: 'moderate',
    parameter: 'text-readability',
    description:
      'Screen-reader users browsing a list of links on a page hear repeated "Read more" items without knowing where each link leads.',
    recommendation:
      'Make link text self-explanatory or add descriptive context (for example, "Read the annual accessibility report").',
    wcagReference: {
      code: '2.4.4',
      name: 'Link Purpose (In Context)',
      level: 'A',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/link-purpose-in-context.html',
    },
    affectedElement: 'section.articles a.more-link',
    codeBefore: '<a href="/guides/contrast" class="more-link">Read more</a>',
    codeAfter:
      '<a href="/guides/contrast" class="more-link">Read our colour contrast guide</a>',
    occurrences: 5,
  },
  {
    id: 'demo-structure-heading-skip',
    title: 'Heading hierarchy skips directly from <h1> to <h4>',
    severity: 'moderate',
    parameter: 'page-structure',
    description:
      'Jumping over <h2> and <h3> levels breaks the document outline that assistive technology users rely on to scan sections.',
    recommendation:
      'Order headings sequentially (h1, then h2, then h3) based on structure, and use CSS classes for visual sizing rather than heading levels.',
    wcagReference: {
      code: '1.3.1',
      name: 'Info and Relationships',
      level: 'A',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html',
    },
    affectedElement: 'main section h4.section-title',
    codeBefore: '<h4 class="text-2xl font-bold">Customer Stories</h4>',
    codeAfter: '<h2 class="text-2xl font-bold">Customer Stories</h2>',
    occurrences: 3,
  },
  {
    id: 'demo-contrast-button-hover',
    title: 'Secondary outline button borders have insufficient contrast against page background',
    severity: 'moderate',
    parameter: 'colour-contrast',
    description:
      'A pale sky border (#BAE6FD) on white yields 1.5:1 contrast, making the interactive boundary hard to distinguish for low-vision visitors.',
    recommendation:
      'Use a stronger border tone (#7DD3FC paired with dark text or #0284C7 for active states) or subtle fill contrast so UI control boundaries achieve at least 3:1.',
    wcagReference: {
      code: '1.4.11',
      name: 'Non-text Contrast',
      level: 'AA',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html',
    },
    affectedElement: 'button.btn-secondary',
    codeBefore: 'border: 1px solid #bae6fd;',
    codeAfter: 'border: 1px solid #0284c7;\ncolor: #0369a1;',
    occurrences: 4,
  },
  {
    id: 'demo-readability-line-height',
    title: 'Long-form paragraphs use tight line-height and fixed pixel sizing',
    severity: 'minor',
    parameter: 'text-readability',
    description:
      'A 13px fixed body size with 1.2 line-height crowds adjacent lines of text and can resist user font preferences.',
    recommendation:
      'Set base copy to at least 1rem (16px) with a comfortable line-height of 1.5–1.65 using relative rem/em units.',
    wcagReference: {
      code: '1.4.12',
      name: 'Text Spacing',
      level: 'AA',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/text-spacing.html',
    },
    affectedElement: 'article.policy-body p',
    codeBefore: 'font-size: 13px;\nline-height: 1.2;',
    codeAfter: 'font-size: 1rem;\nline-height: 1.6;',
    occurrences: 7,
  },
  {
    id: 'demo-structure-skip-link',
    title: 'Page lacks a "Skip to main content" link and explicit <main> landmark',
    severity: 'minor',
    parameter: 'page-structure',
    description:
      'Without a skip link or <main> landmark, keyboard users must tab through every header navigation item on each page load.',
    recommendation:
      'Add a visually hidden skip link as the first focusable element in <body> pointing to #main-content on the <main> element.',
    wcagReference: {
      code: '2.4.1',
      name: 'Bypass Blocks',
      level: 'A',
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/bypass-blocks.html',
    },
    affectedElement: 'body > header',
    codeBefore: '<div class="page-content">...</div>',
    codeAfter:
      '<a href="#main-content" class="sr-only focus:not-sr-only">Skip to main content</a>\n<main id="main-content">...</main>',
    occurrences: 1,
  },
];

export const SAMPLE_DEMO_SITES = [
  {
    label: 'northstar-shop.example',
    url: 'https://northstar-shop.example',
    note: 'E-commerce storefront demo',
  },
  {
    label: 'harbour-clinic.example',
    url: 'https://harbour-clinic.example',
    note: 'Healthcare portal demo',
  },
  {
    label: 'civic-docs.example',
    url: 'https://civic-docs.example',
    note: 'Public documentation demo',
  },
];
