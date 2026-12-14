'use client';

import { useEffect, useRef } from 'react';
import { commerceAnalyticsAllowed, commerceConsentEvent, trackCommerceEvent } from '../../lib/analytics/commerce';

export function CommerceLandingView() {
  const tracked = useRef(false);
  useEffect(() => {
    function track() {
      if (tracked.current || !commerceAnalyticsAllowed()) return;
      tracked.current = true;
      trackCommerceEvent('landing_page_viewed');
    }
    track();
    window.addEventListener(commerceConsentEvent, track);
    return () => window.removeEventListener(commerceConsentEvent, track);
  }, []);
  return null;
}
