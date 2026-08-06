import Link from 'next/link'

export default function Header() {
  return (
    <header className="site-header">
      <Link href="/" className="logo-link">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="bateuma.online" className="logo-img" />
      </Link>
    </header>
  )
}
