import '../styles/globals.css'
import type { AppProps } from 'next/app'
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Script from 'next/script'
import Header from '../components/Header'
import { GA_MEASUREMENT_ID, pageview } from '../lib/gtag'

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter()

  useEffect(() => {
    if (typeof window === 'undefined') return
    const confirmed = localStorage.getItem('ageConfirmed')
    if (!confirmed && router.pathname !== '/age') {
      router.replace('/age')
    }
  }, [router])

  // Next's pages router doesn't reload on client-side navigation, so gtag's
  // own pageview never fires again after the first load — send one manually
  // on every route change instead.
  useEffect(() => {
    const handleRouteChange = (url: string) => pageview(url)
    router.events.on('routeChangeComplete', handleRouteChange)
    return () => router.events.off('routeChangeComplete', handleRouteChange)
  }, [router.events])

  return (
    <>
      <Head>
        <link rel="icon" type="image/png" href="/favicon.png" />
      </Head>
      {GA_MEASUREMENT_ID && (
        <>
          <Script strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />
          <Script id="ga-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `}
          </Script>
        </>
      )}
      <Header />
      <Component {...pageProps} />
    </>
  )
}
