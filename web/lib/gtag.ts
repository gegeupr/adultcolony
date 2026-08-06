export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ''

export function pageview(url: string) {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || !window.gtag) return
  window.gtag('config', GA_MEASUREMENT_ID, { page_path: url })
}

// Affiliate click tracking. Only covers elements we render directly (the
// Faphouse banners, the live-model cards) — the cam widget is a third-party
// iframe on another domain, so a click inside it is cross-origin and simply
// invisible to any JS running on this page; there's no way to intercept it
// from here short of the widget provider's own analytics.
export function trackEvent(action: string, params: Record<string, string | number> = {}) {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || !window.gtag) return
  window.gtag('event', action, params)
}

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void
    dataLayer: unknown[]
  }
}
