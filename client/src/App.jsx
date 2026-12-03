import { useCallback, useEffect, useState } from 'react';

const api = '/api';

function normalizeLink(item) {
  const shortUrl = item.shortUrl || item.short_url || item.url || item.shortLink;
  return {
    id: item.id || shortUrl,
    shortUrl,
    destination: item.originalUrl || item.original_url || item.longUrl || item.destination || item.target,
    clicks: item.clicks ?? item.clickCount ?? 0,
    createdAt: item.createdAt || item.created_at,
  };
}

function displayDate(value) {
  if (!value) return 'Recently created';
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? 'Recently created' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function App() {
  const [longUrl, setLongUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [shortened, setShortened] = useState(null);
  const [links, setLinks] = useState([]);
  const [loadingLinks, setLoadingLinks] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const loadLinks = useCallback(async () => {
    setLoadingLinks(true);
    try {
      const response = await fetch(`${api}/links`);
      if (!response.ok) throw new Error('Could not load your recent links.');
      const payload = await response.json();
      const items = Array.isArray(payload) ? payload : payload.links || payload.data || [];
      setLinks(items.map(normalizeLink).filter((item) => item.shortUrl));
    } catch (err) {
      setError(err.message || 'Something went wrong while loading links.');
    } finally {
      setLoadingLinks(false);
    }
  }, []);

  useEffect(() => { loadLinks(); }, [loadLinks]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setCopied(false);
    if (!longUrl.trim()) return setError('Paste a URL to get started.');
    try { new URL(longUrl); } catch { return setError('Enter a complete URL, including https://.'); }
    setSubmitting(true);
    try {
      const response = await fetch(`${api}/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: longUrl.trim(), alias: alias.trim() || undefined }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || payload.error || 'Unable to shorten that URL.');
      const result = normalizeLink(payload.link || payload);
      if (!result.shortUrl) throw new Error('The API did not return a shortened URL.');
      setShortened(result);
      setLongUrl('');
      setAlias('');
      await loadLinks();
    } catch (err) { setError(err.message || 'Something went wrong. Please try again.'); }
    finally { setSubmitting(false); }
  }

  async function copyUrl(url) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setError('Copy failed. Select the link and copy it manually.'); }
  }

  return (
    <div className="app-shell">
      <header className="topbar"><a className="brand" href="/" aria-label="Linkforge home"><span className="brand-mark">↗</span><span>linkforge</span></a><span className="status-pill"><i /> Simple link sharing</span></header>
      <main>
        <section className="hero"><div className="eyebrow">LINKS, REFINED</div><h1>Make every link<br /><em>worth sharing.</em></h1><p>Turn long, forgettable URLs into clean links people can trust — in a single click.</p></section>
        <section className="shortener-card" aria-label="URL shortener">
          <form onSubmit={handleSubmit}>
            <label htmlFor="long-url">Paste your long URL</label>
            <div className="url-row"><span className="url-icon">⌁</span><input id="long-url" type="url" value={longUrl} onChange={(event) => setLongUrl(event.target.value)} placeholder="https://your-very-long-link.com/goes-here" autoComplete="url" /><button type="submit" disabled={submitting}>{submitting ? <span className="spinner" /> : 'Shorten link'}<span aria-hidden="true">→</span></button></div>
            <div className="alias-row"><label htmlFor="alias">Custom alias <span>optional</span></label><div className="alias-input"><span>linkforge.to/</span><input id="alias" value={alias} onChange={(event) => setAlias(event.target.value.replace(/[^a-zA-Z0-9-_]/g, ''))} placeholder="your-alias" maxLength="32" /></div></div>
          </form>
          {error && <div className="message error" role="alert">{error}</div>}
          {shortened && <div className="result" role="status"><div><span className="result-label">YOUR SHORT LINK</span><a href={shortened.shortUrl} target="_blank" rel="noreferrer">{shortened.shortUrl}</a></div><button className="copy-button" onClick={() => copyUrl(shortened.shortUrl)}>{copied ? 'Copied ✓' : 'Copy link'}</button></div>}
        </section>
        <section className="recent"><div className="section-heading"><div><div className="eyebrow">YOUR LIBRARY</div><h2>Recent links</h2></div><button className="refresh" onClick={loadLinks} aria-label="Refresh recent links">↻</button></div>
          {loadingLinks ? <div className="state"><span className="spinner dark" /> Loading your links…</div> : links.length === 0 ? <div className="state empty"><span className="empty-icon">✦</span><strong>Your library is empty</strong><span>Shorten your first link above and it will appear here.</span></div> : <div className="link-list">{links.map((link) => <article className="link-item" key={link.id}><div className="link-symbol">↗</div><div className="link-info"><a href={link.shortUrl} target="_blank" rel="noreferrer">{link.shortUrl}</a><span>{link.destination || 'Original URL unavailable'}</span></div><div className="link-meta"><span>{link.clicks} clicks</span><small>{displayDate(link.createdAt)}</small></div><button className="icon-copy" onClick={() => copyUrl(link.shortUrl)} aria-label={`Copy ${link.shortUrl}`}>▣</button></article>)}</div>}
        </section>
      </main>
      <footer><span>LINKFORGE © 2025</span><span>Built for better sharing</span></footer>
    </div>
  );
}

export default App;
