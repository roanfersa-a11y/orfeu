import Link from 'next/link'
import { listar } from '@/lib/pecas-store'

export default async function PecasPage() {
  const pecas = await listar()
  return (
    <section className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="mb-2 text-3xl">Peças</h1>
      <p className="mb-8 text-muted">Cada peça guarda a partitura, as tomadas e a mixagem.</p>
      <ul className="grid gap-3">
        {pecas.map((peca) => (
          <li key={peca.id}>
            <Link href={`/peca/${peca.id}`} className="block rounded-xl border border-line px-4 py-3">
              <span className="block text-lg">{peca.titulo}</span>
              <span className="text-sm text-muted">{peca.id === 'demo' ? 'Exemplo, sem conta' : peca.criadaEm}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
