/**
 * Fila das três ações da oficina. A origem de cada uma vem só do ambiente
 * e fica vazia até alguém configurar o deploy. O cliente não escolhe URL.
 */

const ACOES = ['gerar', 'transcrever', 'separar']

function limpa(valor) {
  return String(valor || '').trim().replace(/\/$/, '')
}

export function origem(acao) {
  if (!ACOES.includes(acao)) {
    const erro = new Error('Ação desconhecida.')
    erro.codigo = 'ACAO'
    throw erro
  }
  if (acao === 'gerar') return limpa(process.env.MODAL_ENGINE_ORIGIN) || limpa(process.env.MODAL_YUE2_ORIGIN)
  if (acao === 'transcrever') return limpa(process.env.MODAL_TRANSCREVER_ORIGIN)
  return limpa(process.env.MODAL_SEPARAR_ORIGIN)
}

export async function pedir(acao, corpo) {
  const base = origem(acao)
  if (!base) {
    const erro = new Error(`A origem de ${acao} não está configurada.`)
    erro.codigo = 'SEM_ORIGEM'
    throw erro
  }
  const resposta = await fetch(`${base}/orfeu/${acao}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corpo ?? {}),
  })
  if (!resposta.ok) {
    const erro = new Error(`A fila de ${acao} respondeu ${resposta.status}.`)
    erro.codigo = 'FILA'
    throw erro
  }
  return resposta.json()
}
