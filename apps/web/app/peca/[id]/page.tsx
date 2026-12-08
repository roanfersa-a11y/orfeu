import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ler } from '@/lib/pecas-store'
import Oficina from './oficina'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const peca = await ler(id)
  return { title: peca?.titulo ?? 'Peça' }
}

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const peca = await ler(id)
  if (!peca) notFound()
  return <Oficina inicial={peca} />
}
