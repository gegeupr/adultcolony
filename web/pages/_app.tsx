import '../styles/globals.css'
import type { AppProps } from 'next/app'
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Header from '../components/Header'

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter()

  useEffect(() => {
    if (typeof window === 'undefined') return
    const confirmed = localStorage.getItem('ageConfirmed')
    if (!confirmed && router.pathname !== '/age') {
      router.replace('/age')
    }
  }, [router])

  return (
    <>
      <Head>
        <link rel="icon" type="image/png" href="/favicon.png" />
      </Head>
      <Header />
      <Component {...pageProps} />
    </>
  )
}
