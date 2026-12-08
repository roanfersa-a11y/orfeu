import { options, json } from '@/lib/cors'
import { acaoDe, FilaErro, pedir } from '@/lib/fila'
import { novoId, type Origem, type Peca, type Tomada } from '@/lib/peca'
import { gravar, ler } from '@/lib/pecas-store'

export function OPTIONS() {
  return options()
}

const origemDaAcao: Record<string, Origem> = { gerar: 'geracao', transcrever: 'importacao', separar: 'stem' }

export async function POST(req: Request) {
  const corpo = (await req.json().catch(() => ({}))) as { acao?: unknown; id?: unknown; pedido?: unknown }
  let acao
  try {
    acao = acaoDe(corpo.acao)
  } catch (erro) {
    if (erro instanceof FilaErro) return json({ erro: erro.message }, 400)
    throw erro
  }
  const id = typeof corpo.id === 'string' ? corpo.id : ''
  const peca = await ler(id, req)
  if (!peca) return json({ erro: 'Peça não encontrada.' }, 404)
  try {
    const resultado = await pedir(acao, { peca, pedido: typeof corpo.pedido === 'string' ? corpo.pedido : '' })
    const tomada = tomadaDe(acao, peca, resultado)
    const seguinte = tomada ? comTomada(peca, tomada) : peca
    if (tomada) await gravar(seguinte, req)
    return json({ peca: seguinte, resultado })
  } catch (erro) {
    if (erro instanceof FilaErro) return json({ erro: erro.message, peca }, erro.codigo === 'SEM_ORIGEM' ? 409 : 502)
    throw erro
  }
}

function tomadaDe(acao: string, peca: Peca, resultado: unknown): Tomada | null {
  if (!resultado || typeof resultado !== 'object') return null
  const audio = (resultado as { audio?: unknown }).audio
  if (typeof audio !== 'string' || !audio) return null
  const ultimo = peca.partitura.compassos.at(-1)?.indice ?? 1
  return {
    id: novoId(),
    origem: origemDaAcao[acao] ?? 'geracao',
    titulo: acao,
    inicioCompasso: 1,
    fimCompasso: ultimo,
    ganhoDb: 0,
    mudo: false,
    audio,
  }
}

function comTomada(peca: Peca, tomada: Tomada): Peca {
  return { ...peca, tomadas: [...peca.tomadas, tomada], mix: { ordem: [...peca.mix.ordem, tomada.id] } }
}
