'use client';

import { useEffect } from 'react';
import { afterLoad } from '@/lib/hls';
import { GTM_ID } from '@/lib/config';

type W = Window & { dataLayer?: unknown[] };

/**
 * Google Tag Manager only: every other tag (Meta pixels, GA4, LinkedIn…) lives in the GTM container.
 * Standard bootstrap (gtm.start + gtm.js), injected after the load event so the first render is untouched.
 */
export default function Analytics() {
  useEffect(() => {
    return afterLoad(() => {
      const w = window as W;
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
      document.head.appendChild(s);
    });
  }, []);

  return null;
}
