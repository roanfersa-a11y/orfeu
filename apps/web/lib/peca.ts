export const VERSAO = 1 as const
export const ORIGENS = ['geracao', 'gravacao', 'importacao', 'stem'] as const
const ID = /^[a-z0-9][a-z0-9-]{0,63}$/

export type Origem = (typeof ORIGENS)[number]
export type Nota = { grau: string; duracao: string }
export type Compasso = { indice: number; tonalidade: string; acorde: string; melodia: Nota[] }
export type Tomada = {
  id: string
  origem: Origem
  titulo: string
  inicioCompasso: number
  fimCompasso: number
  ganhoDb: number
  mudo: boolean
  audio: string | null
}
export type Peca = {
  versao: typeof VERSAO
  id: string
  titulo: string
  criadaEm: string
  partitura: { formula: string; andamento: number; compassos: Compasso[] }
  tomadas: Tomada[]
  mix: { ordem: string[] }
}

export class PecaInvalida extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PecaInvalida'
  }
}

const texto = (valor: unknown, campo: string) => {
  if (typeof valor !== 'string') throw new PecaInvalida(`${campo} precisa ser texto.`)
  return valor
}

export function parsePeca(valor: unknown): Peca {
  if (!valor || typeof valor !== 'object') throw new PecaInvalida('A peça precisa ser um objeto.')
  const bruto = valor as Record<string, unknown>
  if (bruto.versao !== VERSAO) throw new PecaInvalida('A versão da peça não é 1.')
  const id = texto(bruto.id, 'id')
  if (!ID.test(id)) throw new PecaInvalida('O id da peça não serve.')
  const titulo = texto(bruto.titulo, 'titulo').trim()
  if (!titulo || titulo.length > 160) throw new PecaInvalida('O título da peça não serve.')
  const partitura = bruto.partitura
  if (!partitura || typeof partitura !== 'object') throw new PecaInvalida('A partitura falta.')
  const p = partitura as Record<string, unknown>
  if (typeof p.formula !== 'string' || typeof p.andamento !== 'number' || p.andamento <= 0) {
    throw new PecaInvalida('A fórmula ou o andamento não servem.')
  }
  if (!Array.isArray(p.compassos)) throw new PecaInvalida('Os compassos faltam.')
  const compassos = p.compassos.map((item, i) => compasso(item, i))
  if (!Array.isArray(bruto.tomadas)) throw new PecaInvalida('As tomadas faltam.')
  const tomadas = bruto.tomadas.map((item, i) => tomada(item, i))
  const mix = bruto.mix
  if (!mix || typeof mix !== 'object' || !Array.isArray((mix as { ordem?: unknown }).ordem)) {
    throw new PecaInvalida('A mixagem falta.')
  }
  const ids = new Set(tomadas.map((item) => item.id))
  const ordem = (mix as { ordem: unknown[] }).ordem.map((item, i) => {
    if (typeof item !== 'string' || !ids.has(item)) throw new PecaInvalida(`A ordem ${i + 1} não aponta para uma tomada.`)
    return item
  })
  return {
    versao: VERSAO,
    id,
    titulo,
    criadaEm: typeof bruto.criadaEm === 'string' ? bruto.criadaEm : new Date().toISOString(),
    partitura: { formula: p.formula, andamento: p.andamento, compassos },
    tomadas,
    mix: { ordem },
  }
}

function compasso(valor: unknown, i: number): Compasso {
  if (!valor || typeof valor !== 'object') throw new PecaInvalida(`O compasso ${i + 1} não serve.`)
  const bruto = valor as Record<string, unknown>
  if (!Number.isInteger(bruto.indice) || (bruto.indice as number) < 1) throw new PecaInvalida(`O compasso ${i + 1} não tem índice.`)
  if (!Array.isArray(bruto.melodia)) throw new PecaInvalida(`O compasso ${i + 1} não tem melodia.`)
  return {
    indice: bruto.indice as number,
    tonalidade: typeof bruto.tonalidade === 'string' ? bruto.tonalidade : '',
    acorde: typeof bruto.acorde === 'string' ? bruto.acorde : '',
    melodia: bruto.melodia.map((nota) => {
      if (!nota || typeof nota !== 'object') throw new PecaInvalida('Uma nota da melodia não serve.')
      const n = nota as Record<string, unknown>
      if (typeof n.grau !== 'string' || typeof n.duracao !== 'string') throw new PecaInvalida('Uma nota da melodia não serve.')
      return { grau: n.grau, duracao: n.duracao }
    }),
  }
}

function tomada(valor: unknown, i: number): Tomada {
  if (!valor || typeof valor !== 'object') throw new PecaInvalida(`A tomada ${i + 1} não serve.`)
  const bruto = valor as Record<string, unknown>
  const id = texto(bruto.id, 'tomada')
  if (!ID.test(id)) throw new PecaInvalida(`A tomada ${i + 1} não tem id.`)
  if (!ORIGENS.includes(bruto.origem as Origem)) throw new PecaInvalida(`A origem da tomada ${i + 1} não serve.`)
  if (!Number.isInteger(bruto.inicioCompasso) || !Number.isInteger(bruto.fimCompasso)) {
    throw new PecaInvalida(`O trecho da tomada ${i + 1} não serve.`)
  }
  if (typeof bruto.ganhoDb !== 'number') throw new PecaInvalida(`O ganho da tomada ${i + 1} não serve.`)
  return {
    id,
    origem: bruto.origem as Origem,
    titulo: typeof bruto.titulo === 'string' ? bruto.titulo : 'Tomada',
    inicioCompasso: bruto.inicioCompasso as number,
    fimCompasso: bruto.fimCompasso as number,
    ganhoDb: bruto.ganhoDb,
    mudo: bruto.mudo === true,
    audio: typeof bruto.audio === 'string' ? bruto.audio : null,
  }
}

export function novaPeca(titulo: string, id = novoId()): Peca {
  return {
    versao: VERSAO,
    id,
    titulo: titulo.trim() || 'Peça sem título',
    criadaEm: new Date().toISOString(),
    partitura: { formula: '4/4', andamento: 96, compassos: [] },
    tomadas: [],
    mix: { ordem: [] },
  }
}

export function novoId() {
  const bytes = crypto.getRandomValues(new Uint8Array(4))
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
}
