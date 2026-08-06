import { useRouter } from 'next/router'

export default function Age() {
  const router = useRouter()

  function accept() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ageConfirmed', 'true')
    }
    router.replace('/')
  }

  function decline() {
    if (typeof window !== 'undefined') {
      window.location.href = 'https://www.google.com'
    }
  }

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 24 }}>
      <h1>Confirmação de Idade</h1>
      <p>Este site contém conteúdo adulto. Você confirma que tem 18 anos ou mais?</p>
      <div style={{ marginTop: 16 }}>
        <button onClick={accept} style={{ padding: '8px 12px', marginRight: 8 }}>Sim, tenho 18+</button>
        <button onClick={decline} style={{ padding: '8px 12px' }}>Não</button>
      </div>
    </div>
  )
}
