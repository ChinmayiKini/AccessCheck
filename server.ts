

import express from 'express';
import { chromium } from 'playwright';
import cors from 'cors';
import AxeBuilder from '@axe-core/playwright';
import dns from 'node:dns/promises';
import net from 'node:net';

const app = express();

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.FRONTEND_ORIGIN,
].filter((origin): origin is string => Boolean(origin));

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
}));

app.use(express.json({ limit: '10kb' }));

const PORT = Number(process.env.PORT) || 4000;

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);

  if (parts.length !== 4 || parts.some(n => n < 0 || n > 255)) {
    return true;
  }

  const [a, b] = parts;

  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

function isPrivateIP(ip: string): boolean {
  const version = net.isIP(ip);

  if (version === 4) return isPrivateIPv4(ip);

  if (version === 6) {
    const normalized = ip.toLowerCase();

    return (
      normalized === '::1' ||
      normalized === '::' ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('fe80:') ||
      normalized.startsWith('::ffff:')
    );
  }

  return true;
}

async function validatePublicUrl(value: unknown): Promise<URL> {
  if (typeof value !== 'string' || value.length > 2048) {
    throw new Error('Please provide a valid website URL.');
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error('Invalid website URL.');
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only HTTP and HTTPS websites are supported.');
  }

  if (url.username || url.password) {
    throw new Error('URLs containing login credentials are not allowed.');
  }

  if (!url.hostname || url.hostname === 'localhost') {
    throw new Error('Please enter a publicly accessible website.');
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, '');

  if (net.isIP(hostname)) {
    if (isPrivateIP(hostname)) {
      throw new Error('Private or local IP addresses are not allowed.');
    }
  } else {
    const records = await dns.lookup(hostname, { all: true });

    if (
      records.length === 0 ||
      records.some(record => isPrivateIP(record.address))
    ) {
      throw new Error('This website does not resolve to a safe public address.');
    }
  }

  return url;
}
let scanInProgress = false;
app.post('/api/scan', async (req, res) => {
  let browser;

  if (scanInProgress) {
    return res.status(429).json({
      error: 'Another scan is currently running. Please try again shortly.',
    });
  }

  scanInProgress = true;

  try {
    const url = await validatePublicUrl(req.body?.url);

    browser = await chromium.launch({
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--disable-extensions',
    '--disable-background-networking',
  ],
});

    const context = await browser.newContext();
    const page = await context.newPage();

await page.route('**/*', (route) => {
  const resourceType = route.request().resourceType();

  if (['image', 'media', 'font'].includes(resourceType)) {
    return route.abort();
  }

  return route.continue();
});

page.setDefaultNavigationTimeout(30000);
    await page.goto(url.toString(), {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });

    // Prevent scanning a page reached through a redirect
    // to a local or private host.
    await validatePublicUrl(page.url());

    const results = await new AxeBuilder({ page }).analyze();

    console.log('Website scanned:', page.url());
    console.log('Violations detected:', results.violations.length);

    res.json({
      url: page.url(),
      violations: results.violations.map(violation => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        description: violation.description,
        helpUrl: violation.helpUrl,
        tags: violation.tags,
        nodes: violation.nodes.map(node => ({
          html: node.html,
          target: node.target,
          failureSummary: node.failureSummary,
        })),
      })),
    });

  } catch (error) {
    console.error('Scan error:', error);

    let message = 'Unable to scan this website. Please try again later.';
    let status = 500;

    if (error instanceof Error) {
      if (
        error.message.includes('valid website URL') ||
        error.message.includes('Invalid website URL') ||
        error.message.includes('Only HTTP and HTTPS') ||
        error.message.includes('credentials') ||
        error.message.includes('publicly accessible') ||
        error.message.includes('Private or local') ||
        error.message.includes('safe public address')
      ) {
        message = error.message;
        status = 400;

      } else if (
        error.message.includes('ENOTFOUND') ||
        error.message.includes('getaddrinfo')
      ) {
        message = 'Website could not be found. Please check the URL and try again.';
        status = 404;

      } else if (
        error.message.includes('Timeout') ||
        error.message.includes('timeout')
      ) {
        message = 'The website took too long to respond. Please try again later.';
        status = 504;

      } else if (
        error.message.includes('net::ERR') ||
        error.message.includes('ECONNREFUSED') ||
        error.message.includes('ECONNRESET')
      ) {
        message = 'We could not connect to this website. Please check the URL or try again later.';
        status = 502;
      }
    }

    res.status(status).json({ error: message });

   } finally {
    try {
      if (browser) {
        await browser.close();
      }
    } finally {
      scanInProgress = false;
    }
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AccessCheck backend running on port ${PORT}`);
});
