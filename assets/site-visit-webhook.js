/* Fonte della visita: invia soltanto una categoria e il minuto UTC.
 * Il ricevitore conserva soltanto categoria e orario arrotondato.
 */
(() => {
  'use strict';
  const siteHosts = new Set(['domoticabari.it', 'www.domoticabari.it']);
  if (!siteHosts.has(location.hostname)) return;
  let host = '';
  try { host = new URL(document.referrer).hostname.toLowerCase(); } catch (_) {}
  if (siteHosts.has(host)) return; // esclude i passaggi tra pagine del sito
  const tag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
  const from = (domain) => host === domain || host.endsWith('.' + domain);
  let source = 'unknown';
  if (from('chatgpt.com') || host === 'chat.openai.com' || tag === 'chatgpt.com' || tag === 'chatgpt') {
    source = 'chatgpt';
  } else if (host === 'gemini.google.com' || tag === 'gemini') {
    source = 'gemini';
  } else if (from('duckduckgo.com')) {
    source = 'duckduckgo';
  } else if (['www.google.com', 'google.com', 'www.google.it', 'google.it'].includes(host)) {
    source = 'google';
  } else if (from('bing.com')) {
    source = 'bing';
  } else if (['facebook.com','instagram.com','linkedin.com','tiktok.com','x.com','t.co'].some(from)) {
    source = 'social';
  } else if (host) {
    source = 'other';
  }
  const timestamp = new Date(Math.floor(Date.now() / 60000) * 60000).toISOString();
  fetch('https://pocketbase.wildcat.freeddns.org/api/domoticabari/visit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source, timestamp }),
    keepalive: true,
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
  }).catch(() => {});
})();
