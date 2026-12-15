import type { Rng } from '../../../aleatorio.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesDocumentoGerador } from '../../../tipos.ts';

export type OpcoesNif = OpcoesDocumentoGerador;

/** Dígito de controlo do NIF e do NIPC: pesos 9 a 2, módulo 11. */
export function digitoNif(base: readonly number[]): number {
  let soma = 0;
  base.forEach((d, i) => (soma += d * (9 - i)));
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function formatarNif(nif: string): string {
  return nif.replace(/^(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');
}

/** Confere o formato e o dígito de controlo de um NIF ou NIPC, com ou sem espaços. */
export function nifValido(nif: string): boolean {
  const limpo = nif.replace(/\s/g, '');
  if (!/^\d{9}$/.test(limpo)) return false;
  const numeros = [...limpo].map(Number);
  return numeros[8] === digitoNif(numeros.slice(0, 8));
}

function gerarComPrefixo(rng: Rng, prefixos: readonly number[], formatado: boolean): string {
  const base = [rng.sortear(prefixos), ...rng.digitos(7)];
  const nif = [...base, digitoNif(base)].join('');
  return formatado ? formatarNif(nif) : nif;
}

/** NIF fictício de pessoa singular (começa por 1, 2 ou 3) com dígito válido. Ex. "123 456 789". */
export const gerarNif: Gerar<string, OpcoesNif> = (rng, opcoes) =>
  gerarComPrefixo(rng, [1, 2, 3], opcoes.formatado !== false);

/** NIPC fictício de pessoa coletiva (começa por 5) com dígito válido. Ex. "501 234 567". */
export const gerarNipc: Gerar<string, OpcoesNif> = (rng, opcoes) =>
  gerarComPrefixo(rng, [5], opcoes.formatado !== false);
