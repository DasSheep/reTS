import React, { useEffect, useState } from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Link from '@docusaurus/Link';
import styles from './Consent.module.css';

// Analytics only run after an explicit yes. The choice is kept in
// localStorage under KEY; nothing else is stored, and no Google script is
// requested before consent.
const KEY = 'rets-analytics-consent';

function loadGoogleTag(id) {
  if (window.__retsGtagLoaded) return;
  window.__retsGtagLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', id, { anonymize_ip: true });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(s);
}

export function useConsent() {
  const [choice, setChoice] = useState(null);
  useEffect(() => {
    setChoice(localStorage.getItem(KEY) || 'unset');
    const on = () => setChoice(localStorage.getItem(KEY) || 'unset');
    window.addEventListener('rets-consent', on);
    return () => window.removeEventListener('rets-consent', on);
  }, []);
  const set = (value) => {
    if (value) localStorage.setItem(KEY, value); else localStorage.removeItem(KEY);
    window.dispatchEvent(new Event('rets-consent'));
    // Turning analytics off after they loaded needs a reload to drop the script.
    if (value !== 'granted' && window.__retsGtagLoaded) window.location.reload();
  };
  return [choice, set];
}

export default function ConsentBanner() {
  const { siteConfig } = useDocusaurusContext();
  const [choice, set] = useConsent();
  const id = siteConfig.customFields.googleTag;
  useEffect(() => {
    if (choice === 'granted' && id) loadGoogleTag(id);
  }, [choice, id]);
  if (choice !== 'unset') return null;
  return (
    <div className={styles.banner} role="dialog" aria-label="Analytics consent">
      <p>
        May we count your visit with Google Analytics? It helps us see which pages are read. No ads,
        nothing sold. <Link to="/legal#privacy">Details</Link>
      </p>
      <div className={styles.buttons}>
        <button className="button button--primary button--sm" onClick={() => set('granted')}>Allow</button>
        <button className="button button--secondary button--sm" onClick={() => set('denied')}>No thanks</button>
      </div>
    </div>
  );
}

export function ConsentSettings() {
  const [choice, set] = useConsent();
  const label = { granted: 'allowed', denied: 'declined', unset: 'not chosen yet' }[choice] || '';
  return (
    <p>
      Analytics on this browser: <strong>{label}</strong>.{' '}
      {choice === 'granted'
        ? <button className="button button--secondary button--sm" onClick={() => set('denied')}>Turn off</button>
        : <button className="button button--secondary button--sm" onClick={() => set('granted')}>Allow</button>}
    </p>
  );
}
