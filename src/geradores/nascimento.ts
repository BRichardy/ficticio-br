import { zeros } from '../nucleo.ts';
import type { Gerar } from '../nucleo.ts';
import type { OpcoesBase } from '../tipos.ts';

export interface OpcoesNascimento extends OpcoesBase {
  /** Primeiro ano possível. Padrão 1950. */
  anoMin?: number;
  /** Último ano possível. Padrão 2005. */
  anoMax?: number;
}

const DIAS_NO_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/**
 * Data de nascimento no formato AAAA-MM-DD.
 * Os anos são fixos de propósito, para a mesma seed dar o mesmo resultado em qualquer ano.
 */
export const gerarNascimento: Gerar<string, OpcoesNascimento> = (rng, opcoes) => {
  const ano = rng.inteiro(opcoes.anoMin ?? 1950, opcoes.anoMax ?? 2005);
  const mes = rng.inteiro(1, 12);
  const dias = DIAS_NO_MES[mes - 1] as number;
  const dia = rng.inteiro(1, dias); // 29 de fevereiro fica de fora, para simplificar
  return `${zeros(ano, 4)}-${zeros(mes, 2)}-${zeros(dia, 2)}`;
};
