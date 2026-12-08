import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { commit, createRepo, downloadFile, repoExists, type CommitOperation, type RepoId } from '@huggingface/hub'
import { authorize, freshSession, linkedHf, type Session } from '@/lib/auth'
import { novaPeca, novoId, parsePeca, type Peca } from '@/lib/peca'
import demo from './demo-peca.json'

export const DATASET = 'orfeu-pecas'

const memoria = new Map<string, Peca>()

function pastaLocal(pasta: string) {
  return path.join(process.cwd(), 'data', 'pecas', pasta)
}

function fixture(): Peca {
  return parsePeca(demo)
}

async function sessao(req?: Request): Promise<Session | null> {
  if (req?.headers.get('authorization')) {
    const resultado = await authorize(req)
    return 'session' in resultado && resultado.session ? resultado.session : null
  }
  return freshSession()
}

async function conta(req?: Request) {
  const atual = await sessao(req)
  if (!atual) return null
  const hf = linkedHf(atual)
  if (hf) return { handle: hf.handle, token: hf.token, pasta: hf.handle }
  const handle = atual.user.handle || atual.user.name
  if (atual.provider !== 'supabase' && atual.token.startsWith('hf_')) return { handle, token: atual.token, pasta: handle }
  return { handle, token: '', pasta: handle }
}

async function repoDe(handle: string, token: string): Promise<RepoId> {
  const repo: RepoId = { type: 'dataset', name: `${handle}/${DATASET}` }
  if (await repoExists({ repo, accessToken: token })) return repo
  try {
    await createRepo({
      repo,
      accessToken: token,
      visibility: 'private',
      files: [{ path: 'README.md', content: new Blob([`# Peças de ${handle}\n\nCada pasta em \`pecas/\` é uma peça do Orfeu.\n`]) }],
    })
  } catch (erro) {
    const status = Number((erro as { statusCode?: number }).statusCode)
    if (status !== 409) throw erro
  }
  return repo
}

async function lerArquivo(repo: RepoId, token: string, caminho: string) {
  try {
    const arquivo = await downloadFile({ repo, accessToken: token, path: caminho })
    return arquivo ? arquivo.text() : null
  } catch (erro) {
    if (Number((erro as { statusCode?: number }).statusCode) === 404) return null
    throw erro
  }
}

export type Resumo = { id: string; titulo: string; criadaEm: string }

export async function listar(req?: Request): Promise<Resumo[]> {
  const exemplo = memoria.get('demo') ?? fixture()
  const lista: Resumo[] = [{ id: exemplo.id, titulo: exemplo.titulo, criadaEm: exemplo.criadaEm }]
  const quem = await conta(req)
  if (quem?.token) {
    const repo = await repoDe(quem.handle, quem.token)
    const indice = await lerArquivo(repo, quem.token, 'index.json')
    const pecas = indice ? ((JSON.parse(indice) as { pecas?: Resumo[] }).pecas ?? []) : []
    for (const item of pecas) if (item.id !== 'demo') lista.push(item)
    return lista
  }
  const pasta = pastaLocal(quem?.pasta ?? '_local')
  let nomes: string[] = []
  try {
    nomes = await readdir(pasta)
  } catch {
    nomes = []
  }
  for (const nome of nomes) {
    if (nome === 'demo') continue
    try {
      const peca = parsePeca(JSON.parse(await readFile(path.join(pasta, nome, 'peca.json'), 'utf8')))
      lista.push({ id: peca.id, titulo: peca.titulo, criadaEm: peca.criadaEm })
    } catch {
      /* uma pasta incompleta não entra na lista */
    }
  }
  return lista
}

export async function ler(id: string, req?: Request): Promise<Peca | null> {
  if (id === 'demo') return memoria.get('demo') ?? fixture()
  const quem = await conta(req)
  if (quem?.token) {
    const repo = await repoDe(quem.handle, quem.token)
    const texto = await lerArquivo(repo, quem.token, `pecas/${id}/peca.json`)
    return texto ? parsePeca(JSON.parse(texto)) : null
  }
  try {
    const texto = await readFile(path.join(pastaLocal(quem?.pasta ?? '_local'), id, 'peca.json'), 'utf8')
    return parsePeca(JSON.parse(texto))
  } catch {
    return null
  }
}

export async function gravar(peca: Peca, req?: Request) {
  if (peca.id === 'demo') {
    memoria.set('demo', peca)
    return peca
  }
  const quem = await conta(req)
  if (quem?.token) {
    const repo = await repoDe(quem.handle, quem.token)
    const indiceTexto = await lerArquivo(repo, quem.token, 'index.json')
    const pecas = indiceTexto ? ((JSON.parse(indiceTexto) as { pecas?: Resumo[] }).pecas ?? []) : []
    const resumo = { id: peca.id, titulo: peca.titulo, criadaEm: peca.criadaEm }
    const index = { versao: 1, pecas: [resumo, ...pecas.filter((item) => item.id !== peca.id)] }
    const operations: CommitOperation[] = [
      { operation: 'addOrUpdate', path: `pecas/${peca.id}/peca.json`, content: new Blob([JSON.stringify(peca, null, 1)], { type: 'application/json' }) },
      { operation: 'addOrUpdate', path: 'index.json', content: new Blob([JSON.stringify(index, null, 1)], { type: 'application/json' }) },
    ]
    await commit({ repo, accessToken: quem.token, title: peca.titulo, operations })
    return peca
  }
  const destino = path.join(pastaLocal(quem?.pasta ?? '_local'), peca.id)
  await mkdir(destino, { recursive: true })
  await writeFile(path.join(destino, 'peca.json'), JSON.stringify(peca, null, 1))
  return peca
}

/** Grava uma peça recebida da oficina ou da extensão. O id `demo` nunca é reaproveitado. */
export async function receber(bruto: unknown, req?: Request): Promise<Peca> {
  const corpo = bruto && typeof bruto === 'object' ? (bruto as Record<string, unknown>) : {}
  const titulo = typeof corpo.titulo === 'string' && corpo.titulo.trim() ? corpo.titulo.trim() : 'Peça sem título'
  const pedido = typeof corpo.id === 'string' && corpo.id !== 'demo' ? corpo.id : novoId()
  if (corpo.partitura && Array.isArray(corpo.tomadas) && corpo.mix) {
    const peca = parsePeca({
      versao: 1,
      id: pedido,
      titulo,
      criadaEm: typeof corpo.criadaEm === 'string' ? corpo.criadaEm : new Date().toISOString(),
      partitura: corpo.partitura,
      tomadas: corpo.tomadas,
      mix: corpo.mix,
    })
    const existente = await ler(peca.id, req)
    if (existente) return existente
    return gravar(peca, req)
  }
  return gravar(novaPeca(titulo, pedido), req)
}
