import type { Estado } from '../tipos.ts';

/** Faixa de CEP pelos 5 primeiros dígitos, por exemplo [40000, 42599]. */
export type FaixaCep = readonly [inicio: number, fim: number];

export interface Cidade {
  nome: string;
  /** Se faltar, vale a faixa do estado. */
  cep?: FaixaCep;
  /** Se faltar, usamos a lista genérica. */
  bairros?: readonly string[];
  /** Ruas e avenidas conhecidas da cidade, com o tipo (Rua, Avenida...). */
  ruas?: readonly string[];
}

export interface DadosEstado {
  uf: Estado;
  nome: string;
  /** Só o número do DDD, sem zero. */
  ddds: readonly number[];
  cep: FaixaCep;
  cidades: readonly Cidade[];
}
