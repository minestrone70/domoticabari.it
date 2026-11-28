(() => {
  'use strict';

  if (!['www.domoticabari.it', 'domoticabari.it'].includes(location.hostname)) return;

  const measurementId = 'G-RC50RG5MZJ';
  const storageKey = 'domoticabari.analytics-consent.v1';
  const consentLifetime = 180 * 24 * 60 * 60 * 1000;
  let banner = null;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!saved || !['accepted', 'rejected'].includes(saved.choice)) return null;
      if (Date.now() - saved.updatedAt > consentLifetime) {
        localStorage.removeItem(storageKey);
        return null;
      }
      return saved.choice;
    } catch (_) {
      return null;
    }
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ choice, updatedAt: Date.now() }));
    } catch (_) {
      // The current choice still applies to this page if browser storage is unavailable.
    }
  }

  function deleteAnalyticsCookies() {
    const names = document.cookie.split(';').map((part) => part.trim().split('=')[0]);
    const domains = ['', ';domain=domoticabari.it', ';domain=.domoticabari.it', ';domain=www.domoticabari.it'];
    for (const name of names) {
      if (name !== '_ga' && !name.startsWith('_ga_') && name !== '_gid' && !name.startsWith('_gat')) continue;
      for (const domain of domains) {
        document.cookie = name + '=;max-age=0;path=/' + domain;
      }
    }
  }

  function startAnalytics() {
    if (window.__domoticabariGoogleAnalyticsStarted) return;
    window.__domoticabariGoogleAnalyticsStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });

    let pageReferrer = '';
    try {
      if (document.referrer) {
        const referrer = new URL(document.referrer);
        pageReferrer = referrer.origin + referrer.pathname;
      }
    } catch (_) {
      pageReferrer = '';
    }

    window.gtag('config', measurementId, {
      page_location: location.origin + location.pathname,
      page_referrer: pageReferrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);
  }

  function addStyles() {
    if (document.getElementById('domoticabari-analytics-consent-styles')) return;
    const style = document.createElement('style');
    style.id = 'domoticabari-analytics-consent-styles';
    style.textContent = `
      #domoticabari-analytics-banner {
        position: fixed; z-index: 2147483647; left: 16px; right: 16px; bottom: 16px;
        width: min(1080px, calc(100% - 32px)); margin: 0 auto; padding: 18px 20px;
        display: flex; align-items: center; justify-content: space-between; gap: 22px;
        border: 1px solid #cbd8c9; border-radius: 14px; background: #fafbf7;
        box-shadow: 0 12px 40px #19372d2b; color: #19372d;
        font: 16px/1.5 'DM Sans', Arial, sans-serif;
      }
      #domoticabari-analytics-banner p { margin: 0; max-width: 670px; }
      #domoticabari-analytics-banner a { color: #246d57; text-decoration: underline; text-underline-offset: 2px; }
      #domoticabari-analytics-banner .db-consent-actions { display: flex; flex: 0 0 auto; gap: 10px; }
      #domoticabari-analytics-banner button {
        min-height: 44px; padding: 10px 15px; border: 1px solid #246d57; border-radius: 9px;
        background: transparent; color: #19372d; font: 700 14px/1.2 'DM Sans', Arial, sans-serif; cursor: pointer;
      }
      #domoticabari-analytics-banner button[data-consent-accept] { background: #246d57; color: #fff; }
      #domoticabari-analytics-banner button:focus-visible,
      #domoticabari-analytics-manage:focus-visible { outline: 3px solid #a7b877; outline-offset: 3px; }
      #domoticabari-analytics-manage {
        margin-left: 12px; padding: 0; border: 0; background: transparent; color: #246d57;
        font: inherit; text-decoration: underline; text-underline-offset: 2px; cursor: pointer;
      }
      @media (max-width: 700px) {
        #domoticabari-analytics-banner { left: 10px; right: 10px; bottom: 10px; width: calc(100% - 20px); padding: 16px; display: block; }
        #domoticabari-analytics-banner p { font-size: 15px; }
        #domoticabari-analytics-banner .db-consent-actions { margin-top: 14px; }
        #domoticabari-analytics-banner button { flex: 1 1 0; padding: 10px 8px; }
      }
    `;
    document.head.appendChild(style);
  }

  function addManageButton() {
    const privacy = document.querySelector('.footer-privacy');
    if (!privacy || document.getElementById('domoticabari-analytics-manage')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'domoticabari-analytics-manage';
    button.textContent = 'Preferenze privacy';
    button.addEventListener('click', showBanner);
    privacy.appendChild(button);
  }

  function closeBanner() {
    if (banner) banner.remove();
    banner = null;
  }

  function choose(choice) {
    saveChoice(choice);
    closeBanner();
    if (choice === 'accepted') {
      startAnalytics();
      return;
    }
    if (window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
    deleteAnalyticsCookies();
    if (window.__domoticabariGoogleAnalyticsStarted) location.reload();
  }

  function showBanner() {
    if (banner) return;
    addStyles();
    banner = document.createElement('section');
    banner.id = 'domoticabari-analytics-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Preferenze per le statistiche');
    banner.innerHTML = '<p>Usiamo Google Analytics per statistiche di visita. Il tag viene caricato solo se accetti. La scelta resta salvata per sei mesi; puoi cambiarla quando vuoi da <a href="privacy.html#google-analytics">Privacy e statistiche</a>.</p><div class="db-consent-actions"><button type="button" data-consent-reject>Rifiuta</button><button type="button" data-consent-accept>Accetta statistiche</button></div>';
    banner.querySelector('[data-consent-reject]').addEventListener('click', () => choose('rejected'));
    banner.querySelector('[data-consent-accept]').addEventListener('click', () => choose('accepted'));
    document.body.appendChild(banner);
  }

  addManageButton();
  const choice = readChoice();
  if (choice === 'accepted') startAnalytics();
  else if (!choice) showBanner();
})();