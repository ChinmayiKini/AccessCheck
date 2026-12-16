export interface UrlValidationResult {
  isValid: boolean;
  normalizedUrl?: string;
  displayHost?: string;
  error?: string;
}

const HOSTNAME_REGEX =
  /^(localhost|(\d{1,3}\.){3}\d{1,3}|([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,63})$/;

export function validateWebsiteUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      isValid: false,
      error: 'Please enter a website URL before starting a scan.',
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      isValid: false,
      error: 'Website URLs cannot contain spaces. Example: https://example.com',
    };
  }

  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed);

  if (hasExplicitScheme && !/^https?:\/\//i.test(trimmed)) {
    return {
      isValid: false,
      error: 'Only http:// and https:// web addresses are supported.',
    };
  }

  const candidate = hasExplicitScheme ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        isValid: false,
        error: 'Only http:// and https:// web addresses are supported.',
      };
    }

    if (!HOSTNAME_REGEX.test(parsed.hostname)) {
      return {
        isValid: false,
        error:
          'Enter a valid domain name such as example.com or https://example.org/about.',
      };
    }

    return {
      isValid: true,
      normalizedUrl: parsed.toString(),
      displayHost: parsed.hostname.replace(/^www\./i, ''),
    };
  } catch {
    return {
      isValid: false,
      error:
        'That does not look like a valid website URL. Try something like https://example.com.',
    };
  }
}
