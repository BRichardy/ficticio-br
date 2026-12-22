import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesDocumentoGerador } from '../../../tipos.ts';

export interface OpcoesCnpj extends OpcoesDocumentoGerador {
  /** Gera o CNPJ alfanumérico, com letras maiúsculas na raiz. Padrão false. */
  alfanumerico?: boolean;
}

const PESOS_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/** Dígitos e letras maiúsculas que podem aparecer na raiz do CNPJ alfanumérico. */
const ALFANUMERICOS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function digito(base: readonly number[], pesos: readonly number[]): number {
  let soma = 0;
  base.forEach((d, i) => (soma += d * (pesos[i] as number)));
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/**
 * Devolve os 2 dígitos verificadores de uma base de 12 posições.
 * Cada posição vale o código ASCII menos 48, então os dígitos continuam iguais e A vale 17 até Z, que vale 42.
 */
export function digitosCnpj(base: readonly number[]): [number, number] {
  const d1 = digito(base, PESOS_1);
  const d2 = digito([...base, d1], PESOS_2);
  return [d1, d2];
}

export function formatarCnpj(cnpj: string): string {
  return cnpj.replace(/^([0-9A-Z]{2})([0-9A-Z]{3})([0-9A-Z]{3})([0-9A-Z]{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

/**
 * Confere o formato e os dígitos de um CNPJ, numérico ou alfanumérico, com ou sem máscara.
 * Letras minúsculas não são aceitas.
 */
export function cnpjValido(cnpj: string): boolean {
  const limpo = cnpj.replace(/[.\-/\s]/g, '');
  if (!/^[0-9A-Z]{12}\d{2}$/.test(limpo)) return false;
  if (/^(\d)\1{13}$/.test(limpo)) return false;
  const valores = [...limpo].map((c) => c.charCodeAt(0) - 48);
  const [d1, d2] = digitosCnpj(valores.slice(0, 12));
  return valores[12] === d1 && valores[13] === d2;
}

/** CNPJ fictício (matriz, final 0001) com dígitos válidos. Ex. "12.345.678/0001-95". Com alfanumerico, a raiz tem letras, como "12.ABC.345/0001-88". */
export const gerarCnpj: Gerar<string, OpcoesCnpj> = (rng, opcoes) => {
  if (opcoes.alfanumerico) {
    let raiz: string[];
    do {
      raiz = Array.from({ length: 8 }, () => rng.sortear([...ALFANUMERICOS]));
    } while (!raiz.some((c) => c >= 'A'));
    const base = [...raiz.map((c) => c.charCodeAt(0) - 48), 0, 0, 0, 1];
    const cnpj = [...raiz, '0', '0', '0', '1', ...digitosCnpj(base)].join('');
    return opcoes.formatado === false ? cnpj : formatarCnpj(cnpj);
  }

  let raiz: number[];
  do {
    raiz = rng.digitos(8);
  } while (raiz.every((d) => d === raiz[0]));

  const base = [...raiz, 0, 0, 0, 1];
  const cnpj = [...base, ...digitosCnpj(base)].join('');
  return opcoes.formatado === false ? cnpj : formatarCnpj(cnpj);
};
