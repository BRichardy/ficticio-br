import type { Estado } from '../tipos.ts';

/** Faixa de código postal pelos 5 dígitos, por exemplo [44100, 44990]. */
export type FaixaCodigoPostal = readonly [inicio: number, fim: number];

export interface Cidade {
  nome: string;
  /** Faixa do código postal da cidade. */
  cep: FaixaCodigoPostal;
  /** Chave LADA da cidade, só os números (55, 33, 998). */
  lada: number;
  /** Colônias conhecidas da cidade. Se faltar, usamos a lista genérica. */
  bairros?: readonly string[];
  /** Ruas e avenidas conhecidas da cidade, com o tipo (Avenida, Calle...). */
  ruas?: readonly string[];
}

export interface DadosEstado {
  abreviatura: Estado;
  nome: string;
  /** Chave RENAPO de 2 letras usada na CURP, como "JC" para Jalisco. */
  claveCurp: string;
  cep: FaixaCodigoPostal;
  /** A primeira cidade é a capital. Ela aparece mais. */
  cidades: readonly Cidade[];
}
