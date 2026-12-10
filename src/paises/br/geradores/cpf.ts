import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesDocumentoGerador } from '../../../tipos.ts';
import { resolverEstado } from '../localidade.ts';
import type { Estado } from '../tipos.ts';

export type OpcoesCpf = OpcoesDocumentoGerador;

/** O 9º dígito do CPF indica a região fiscal de origem. */
const REGIAO_FISCAL: Record<Estado, number> = {
  DF: 1, GO: 1, MS: 1, MT: 1, TO: 1,
  AC: 2, AM: 2, AP: 2, PA: 2, RO: 2, RR: 2,
  CE: 3, MA: 3, PI: 3,
  AL: 4, PB: 4, PE: 4, RN: 4,
  BA: 5, SE: 5,
  MG: 6,
  ES: 7, RJ: 7,
  SP: 8,
  PR: 9, SC: 9,
  RS: 0,
};

/** Calcula um dígito verificador pelo módulo 11. */
function digito(base: readonly number[], pesoInicial: number): number {
  let soma = 0;
  base.forEach((d, i) => (soma += d * (pesoInicial - i)));
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

/** Devolve os 2 dígitos verificadores de uma base de 9 dígitos. */
export function digitosCpf(base: readonly number[]): [number, number] {
  const d1 = digito(base, 10);
  const d2 = digito([...base, d1], 11);
  return [d1, d2];
}

export function formatarCpf(cpf: string): string {
  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}

/** Confere o formato e os dígitos de um CPF, com ou sem máscara. */
export function cpfValido(cpf: string): boolean {
  const limpo = cpf.replace(/[.\-\s]/g, '');
  if (!/^\d{11}$/.test(limpo)) return false;
  if (/^(\d)\1{10}$/.test(limpo)) return false;
  const numeros = [...limpo].map(Number);
  const [d1, d2] = digitosCpf(numeros.slice(0, 9));
  return numeros[9] === d1 && numeros[10] === d2;
}

/** CPF fictício com dígitos verificadores válidos. Ex. "123.456.789-09". */
export const gerarCpf: Gerar<string, OpcoesCpf> = (rng, opcoes) => {
  let base: number[];
  do {
    base = rng.digitos(9);
    if (opcoes.estado !== undefined) base[8] = REGIAO_FISCAL[resolverEstado(opcoes.estado)];
  } while (base.every((d) => d === base[0])); // 111.111.111-11 e parecidos não valem

  const cpf = [...base, ...digitosCpf(base)].join('');
  return opcoes.formatado === false ? cpf : formatarCpf(cpf);
};
