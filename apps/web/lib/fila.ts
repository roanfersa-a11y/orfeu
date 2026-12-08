/** A fila que a oficina chama. A origem de cada ação vem só do ambiente. */

const ACOES = ['gerar', 'transcrever', 'separar'] as const
export type Acao = (typeof ACOES)[number]

export class FilaErro extends Error {
  constructor(message: string, readonly codigo: 'SEM_ORIGEM' | 'ACAO' | 'FILA') {
    super(message)
    this.name = 'FilaErro'
  }
}

function limpa(valor: string | undefined) {
  return (valor || '').trim().replace(/\/$/, '')
}

export function origem(acao: Acao) {
  if (!ACOES.includes(acao)) throw new FilaErro('Ação desconhecida.', 'ACAO')
  if (acao === 'gerar') return limpa(process.env.MODAL_ENGINE_ORIGIN) || limpa(process.env.MODAL_YUE2_ORIGIN)
  if (acao === 'transcrever') return limpa(process.env.MODAL_TRANSCREVER_ORIGIN)
  return limpa(process.env.MODAL_SEPARAR_ORIGIN)
}

export function acaoDe(valor: unknown): Acao {
  if (typeof valor === 'string' && (ACOES as readonly string[]).includes(valor)) return valor as Acao
  throw new FilaErro('Ação desconhecida.', 'ACAO')
}

export async function pedir(acao: Acao, corpo: unknown) {
  const base = origem(acao)
  if (!base) throw new FilaErro(`A origem de ${acao} não está configurada.`, 'SEM_ORIGEM')
  const resposta = await fetch(`${base}/orfeu/${acao}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corpo ?? {}),
  })
  if (!resposta.ok) throw new FilaErro(`A fila de ${acao} respondeu ${resposta.status}.`, 'FILA')
  return resposta.json() as Promise<unknown>
}
