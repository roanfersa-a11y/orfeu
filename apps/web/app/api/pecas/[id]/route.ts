import { options, json } from '@/lib/cors'
import { PecaInvalida, parsePeca } from '@/lib/peca'
import { gravar, ler } from '@/lib/pecas-store'

export function OPTIONS() {
  return options()
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const peca = await ler(id, req)
  if (!peca) return json({ erro: 'Peça não encontrada.' }, 404)
  return json(peca)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const peca = parsePeca({ ...(await req.json()), id })
    return json(await gravar(peca, req))
  } catch (erro) {
    if (erro instanceof PecaInvalida) return json({ erro: erro.message }, 400)
    throw erro
  }
}
