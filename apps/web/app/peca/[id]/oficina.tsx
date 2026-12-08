'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Peca, Tomada } from '@/lib/peca'

const ACOES = [
  ['gerar', 'Gerar'],
  ['transcrever', 'Transcrever'],
  ['separar', 'Separar'],
] as const

export default function Oficina({ inicial }: { inicial: Peca }) {
  const [peca, setPeca] = useState(inicial)
  const [pedido, setPedido] = useState('')
  const [aviso, setAviso] = useState('')
  const [ocupada, setOcupada] = useState(false)
  const tomadas = new Map(peca.tomadas.map((tomada) => [tomada.id, tomada]))
  const ordem = peca.mix.ordem.map((id) => tomadas.get(id)).filter((item): item is Tomada => !!item)

  async function gravar(seguinte: Peca) {
    setPeca(seguinte)
    const resposta = await fetch(`/api/pecas/${seguinte.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(seguinte),
    })
    if (!resposta.ok) {
      const corpo = await resposta.json().catch(() => ({}))
      setAviso(typeof corpo.erro === 'string' ? corpo.erro : 'Não foi possível gravar a peça.')
    }
  }

  async function pedirAcao(acao: (typeof ACOES)[number][0]) {
    setOcupada(true)
    setAviso('')
    try {
      const resposta = await fetch('/api/fila', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ acao, id: peca.id, pedido }),
      })
      const corpo = await resposta.json().catch(() => ({}))
      if (corpo.peca) setPeca(corpo.peca)
      if (!resposta.ok) setAviso(typeof corpo.erro === 'string' ? corpo.erro : 'A fila não concluiu a ação.')
    } finally {
      setOcupada(false)
    }
  }

  function ganho(id: string, valor: number) {
    const seguinte: Peca = {
      ...peca,
      tomadas: peca.tomadas.map((tomada) => (tomada.id === id ? { ...tomada, ganhoDb: valor } : tomada)),
    }
    void gravar(seguinte)
  }

  return (
    <div className="grid h-dvh grid-rows-[auto_minmax(0,1fr)_auto] bg-paper text-ink">
      <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
        <div>
          <Link href="/" className="text-sm text-muted">
            Peças
          </Link>
          <h1 className="text-xl">{peca.titulo}</h1>
        </div>
        <p className="text-sm text-muted">
          {peca.partitura.formula} · {peca.partitura.andamento}
        </p>
      </header>
      <div className="grid min-h-0 md:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="overflow-auto px-5 py-4" aria-label="Partitura">
          <ol className="grid gap-3">
            {peca.partitura.compassos.map((compasso) => (
              <li key={compasso.indice} className="rounded-lg border border-line px-4 py-3">
                <div className="mb-2 flex justify-between text-sm">
                  <span>Compasso {compasso.indice}</span>
                  <span>
                    {compasso.tonalidade} · {compasso.acorde || '—'}
                  </span>
                </div>
                <p className="font-mono text-sm">{compasso.melodia.map((nota) => `${nota.grau} ${nota.duracao}`).join('  ·  ') || 'pausa'}</p>
              </li>
            ))}
            {peca.partitura.compassos.length === 0 && <li className="text-muted">Esta peça ainda não tem compassos.</li>}
          </ol>
        </section>
        <aside className="overflow-auto border-t border-line px-5 py-4 md:border-t-0 md:border-l" aria-label="Tomadas">
          <h2 className="mb-3 text-sm">Tomadas</h2>
          <ul className="mb-4 grid gap-2">
            {peca.tomadas.map((tomada) => (
              <li key={tomada.id} className="rounded-lg border border-line px-3 py-2 text-sm">
                <p>{tomada.titulo}</p>
                <p className="text-muted">
                  {tomada.origem} · compassos {tomada.inicioCompasso}–{tomada.fimCompasso}
                </p>
                {tomada.audio && <audio className="mt-2 w-full" controls src={tomada.audio} />}
              </li>
            ))}
            {peca.tomadas.length === 0 && <li className="text-sm text-muted">Nenhuma tomada ainda.</li>}
          </ul>
          <label className="mb-3 block text-sm">
            Pedido
            <textarea className="mt-1 w-full rounded-lg border border-line bg-transparent px-3 py-2" rows={3} value={pedido} onChange={(evento) => setPedido(evento.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2">
            {ACOES.map(([acao, rotulo]) => (
              <button key={acao} type="button" className="rounded-full bg-accent px-3 py-1.5 text-sm text-white disabled:opacity-50" disabled={ocupada} onClick={() => void pedirAcao(acao)}>
                {rotulo}
              </button>
            ))}
          </div>
          {aviso && <p className="mt-3 text-sm">{aviso}</p>}
        </aside>
      </div>
      <footer className="border-t border-line px-5 py-3" aria-label="Mixagem">
        <h2 className="mb-2 text-sm">Mixagem</h2>
        <ul className="grid gap-2">
          {ordem.map((tomada) => (
            <li key={tomada.id} className="flex items-center gap-3 text-sm">
              <span className="w-40 truncate">{tomada.titulo}</span>
              <input
                aria-label={`Ganho de ${tomada.titulo}`}
                type="range"
                min={-24}
                max={12}
                step={1}
                value={tomada.ganhoDb}
                onChange={(evento) => ganho(tomada.id, Number(evento.target.value))}
              />
              <span className="w-14 text-muted">{tomada.ganhoDb} dB</span>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  )
}
