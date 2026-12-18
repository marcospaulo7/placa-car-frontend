'use client';

const sources = ['google', 'bing', 'meta', 'facebook', 'instagram', 'tiktok', 'youtube', 'whatsapp', 'direct', 'referral'];
const mediums = ['cpc', 'paid', 'paid_search', 'paid_social', 'organic', 'social', 'email', 'referral', 'none'];

export const commerceConsentEvent = 'placa-car:analytics-consent';
type BrowserCommerceEvent =
  'landing_page_viewed' | 'vehicle_preview_started' | 'vehicle_preview_completed' | 'vehicle_preview_failed' |
  'locked_field_clicked' | 'report_cta_clicked' | 'technical_report_cta_clicked' | 'full_report_cta_clicked' | 'plan_selected' |
  'email_auth_started' | 'report_downloaded' | 'my_reports_accessed' | 'feature_unavailable_viewed' | 'report_feedback_submitted';

function acquisition() {
  const url = new URL(window.location.href);
  const source = url.searchParams.get('utm_source')?.toLowerCase();
  const medium = url.searchParams.get('utm_medium')?.toLowerCase();
  const campaign = url.searchParams.get('utm_campaign')?.toLowerCase();
  const paid = medium && ['cpc', 'paid', 'paid_search', 'paid_social'].includes(medium);
  let externalReferrer = false;
  try { externalReferrer = Boolean(document.referrer && new URL(document.referrer).origin !== url.origin); } catch { /* Ignore invalid referrer. */ }
  const channel = paid ? (source && ['meta', 'facebook', 'instagram', 'tiktok', 'youtube'].includes(source)
    ? 'paid_social' : 'paid_search')
    : medium && ['organic', 'social', 'email', 'referral'].includes(medium) ? medium
    : externalReferrer ? 'referral' : 'direct';
  return {
    ...(source && sources.includes(source) ? { utmSource: source } : {}),
    ...(medium && mediums.includes(medium) ? { utmMedium: medium } : {}),
    ...(campaign && /^[a-z][a-z_]{1,39}$/.test(campaign) ? { utmCampaign: campaign } : {}),
    channel,
  };
}

export function commerceAnalyticsAllowed() {
  return typeof document !== 'undefined' && document.documentElement.dataset.commerceAnalytics === 'allowed' && navigator.doNotTrack !== '1';
}

export function trackCommerceEvent(event: BrowserCommerceEvent, properties: {
  plan?: string; category?: string; field?: string; cta_source?: string; reason?: string; durationMs?: number; feedback?: 'helpful' | 'partially_helpful' | 'not_helpful';
} = {}) {
  if (!commerceAnalyticsAllowed()) return;
  const device = window.innerWidth < 640 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop';
  void fetch('/api/analytics', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
    body: JSON.stringify({ action: 'event', event, properties: { ...properties, ...acquisition(), device } }),
  }).catch(() => {});
}
