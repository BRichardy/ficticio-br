import { normalizar } from '../nucleo.ts';
import type { Gerar } from '../nucleo.ts';
import type { OpcoesBase, OpcoesPais } from '../tipos.ts';
import { gerarNome } from './nome.ts';

/** Domínios reservados para exemplo (RFC 2606). Nenhum e-mail daqui chega em ninguém. */
export const DOMINIOS_EXEMPLO = ['example.com', 'example.org', 'example.net'] as const;

export interface OpcoesEmail extends OpcoesBase, OpcoesPais {
  /** Nome para derivar o e-mail. Se faltar, gera um nome. */
  nome?: string;
}

/** E-mail fictício derivado do nome. Ex. "juliana.almeida42@example.com". */
export const gerarEmail: Gerar<string, OpcoesEmail> = (rng, opcoes) => {
  const nome = opcoes.nome ?? gerarNome(rng, { pais: opcoes.pais });
  const partes = normalizar(nome)
    .replace(/[^a-z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  const primeiro = partes[0] ?? 'usuario';
  const ultimo = partes.length > 1 ? (partes[partes.length - 1] as string) : '';

  const separador = rng.sortear(['.', '_', '']);
  const sufixo = rng.chance(0.5) ? String(rng.inteiro(1, 99)) : '';
  const usuario = ultimo ? `${primeiro}${separador}${ultimo}${sufixo}` : `${primeiro}${sufixo}`;
  return `${usuario}@${rng.sortear(DOMINIOS_EXEMPLO)}`;
};
