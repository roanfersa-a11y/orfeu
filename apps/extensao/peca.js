import { APP } from './hf-auth.js';

function grau(nota) {
  if (!nota) return 'pausa';
  const alter = nota.alter > 0 ? '#'.repeat(nota.alter) : nota.alter < 0 ? 'b'.repeat(-nota.alter) : '';
  return `${nota.letter || 'pausa'}${alter}${nota.octave ?? ''}`;
}

function acorde(compasso) {
  const primeiro = compasso.harmonies?.find((item) => item.chord);
  if (!primeiro?.chord?.root) return '';
  const nome = ({ letter, alter }) => letter + (alter > 0 ? '#'.repeat(alter) : alter < 0 ? 'b'.repeat(-alter) : '');
  return nome(primeiro.chord.root) + (primeiro.chord.text || '') + (primeiro.chord.bass ? `/${nome(primeiro.chord.bass)}` : '');
}

/** Monta uma peça a partir da partitura que a extensão acabou de escrever. */
export function pecaDe(titulo, arranged) {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const id = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  const compassos = (arranged?.measures || []).map((compasso, indice) => ({
    indice: indice + 1,
    tonalidade: compasso.key?.name || '',
    acorde: acorde(compasso),
    melodia: (compasso.staves?.[0] || []).map((nota) => ({
      grau: nota.rest || !nota.pitches?.length ? 'pausa' : grau(nota.pitches[0]),
      duracao: nota.value?.type || String(nota.units ?? ''),
    })),
  }));
  const tomada = `tomada-${id}`;
  return {
    versao: 1,
    id,
    titulo: (titulo || 'Peça').slice(0, 160),
    criadaEm: new Date().toISOString(),
    partitura: { formula: '4/4', andamento: Math.round(arranged?.tempo) || 96, compassos },
    tomadas: [{
      id: tomada,
      origem: 'importacao',
      titulo: 'Trecho gravado',
      inicioCompasso: 1,
      fimCompasso: Math.max(1, compassos.length),
      ganhoDb: 0,
      mudo: false,
      audio: null,
    }],
    mix: { ordem: [tomada] },
  };
}

/** Grava a peça na oficina e abre essa página. Sem APP configurado, não faz nada. */
export async function abrirPeca(titulo, arranged) {
  if (!APP) return;
  const peca = pecaDe(titulo, arranged);
  const resposta = await fetch(`${APP}/api/pecas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(peca),
  });
  if (!resposta.ok) return;
  const corpo = await resposta.json();
  if (corpo?.id) await chrome.tabs.create({ url: `${APP}/peca/${corpo.id}` });
}
