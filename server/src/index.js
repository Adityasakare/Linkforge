const crypto = require('node:crypto');
const express = require('express');

const app = express();
const port = Number(process.env.PORT) || 3000;
const baseUrl = (process.env.BASE_URL || `http://localhost:${port}`).replace(/\/$/, '');
const links = new Map();
const codeLength = 7;

app.use(express.json());

function isHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function createShortCode() {
  let shortCode;
  do {
    shortCode = crypto.randomBytes(8).toString('base64url').slice(0, codeLength);
  } while (links.has(shortCode));
  return shortCode;
}

function toResponse(link) {
  return {
    id: link.id,
    url: link.url,
    shortCode: link.shortCode,
    shortUrl: `${baseUrl}/${link.shortCode}`,
    clicks: link.clicks,
    createdAt: link.createdAt,
  };
}

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.post('/api/shorten', (request, response) => {
  const { url, alias } = request.body || {};

  if (typeof url !== 'string' || !isHttpUrl(url.trim())) {
    return response.status(400).json({ error: 'url must be a valid http or https URL' });
  }

  if (alias !== undefined &&
      (typeof alias !== 'string' || !/^[A-Za-z0-9_-]{3,32}$/.test(alias))) {
    return response.status(400).json({
      error: 'alias must be 3-32 characters using letters, numbers, hyphens, or underscores',
    });
  }

  const shortCode = alias || createShortCode();
  if (links.has(shortCode)) {
    return response.status(409).json({ error: 'short code or alias is already in use' });
  }

  const link = {
    id: crypto.randomUUID(),
    url: url.trim(),
    shortCode,
    clicks: 0,
    createdAt: new Date().toISOString(),
  };
  links.set(shortCode, link);

  return response.status(201).json(toResponse(link));
});

app.get('/api/links', (_request, response) => {
  const recentLinks = Array.from(links.values())
    .slice(-100)
    .reverse()
    .map(toResponse);
  response.json(recentLinks);
});

app.get('/:shortCode', (request, response) => {
  const link = links.get(request.params.shortCode);
  if (!link) {
    return response.status(404).json({ error: 'short link not found' });
  }

  link.clicks += 1;
  return response.redirect(link.url);
});

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ error: 'request body must be valid JSON' });
  }
  return response.status(500).json({ error: 'internal server error' });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Linkforge API listening on ${baseUrl}`);
  });
}

module.exports = { app, links };
