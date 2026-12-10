import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesDocumentoGerador } from '../../../tipos.ts';

export type OpcoesCnpj = OpcoesDocumentoGerador;

const PESOS_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function digito(base: readonly number[], pesos: readonly number[]): number {
  let soma = 0;
  base.forEach((d, i) => (soma += d * (pesos[i] as number)));
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/** Devolve os 2 dígitos verificadores de uma base de 12 dígitos. */
export function digitosCnpj(base: readonly number[]): [number, number] {
  const d1 = digito(base, PESOS_1);
  const d2 = digito([...base, d1], PESOS_2);
  return [d1, d2];
}

export function formatarCnpj(cnpj: string): string {
  return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

/** Confere o formato e os dígitos de um CNPJ numérico, com ou sem máscara. */
export function cnpjValido(cnpj: string): boolean {
  const limpo = cnpj.replace(/[.\-/\s]/g, '');
  if (!/^\d{14}$/.test(limpo)) return false;
  if (/^(\d)\1{13}$/.test(limpo)) return false;
  const numeros = [...limpo].map(Number);
  const [d1, d2] = digitosCnpj(numeros.slice(0, 12));
  return numeros[12] === d1 && numeros[13] === d2;
}

/** CNPJ fictício (matriz, final 0001) com dígitos válidos. Ex. "12.345.678/0001-95". */
export const gerarCnpj: Gerar<string, OpcoesCnpj> = (rng, opcoes) => {
  let raiz: number[];
  do {
    raiz = rng.digitos(8);
  } while (raiz.every((d) => d === raiz[0]));

  const base = [...raiz, 0, 0, 0, 1];
  const cnpj = [...base, ...digitosCnpj(base)].join('');
  return opcoes.formatado === false ? cnpj : formatarCnpj(cnpj);
};
