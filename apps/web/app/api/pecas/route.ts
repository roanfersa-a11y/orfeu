import { options, json } from '@/lib/cors'
import { PecaInvalida } from '@/lib/peca'
import { listar, receber } from '@/lib/pecas-store'

export function OPTIONS() {
  return options()
}

export async function GET(req: Request) {
  return json({ pecas: await listar(req) })
}

export async function POST(req: Request) {
  try {
    const peca = await receber(await req.json().catch(() => ({})), req)
    return json({ id: peca.id, peca }, 201)
  } catch (erro) {
    if (erro instanceof PecaInvalida) return json({ erro: erro.message }, 400)
    throw erro
  }
}
