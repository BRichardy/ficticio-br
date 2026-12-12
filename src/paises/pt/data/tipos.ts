/** Faixa de código postal pelos 4 primeiros dígitos, por exemplo [1000, 1999]. */
export type FaixaCodigoPostal = readonly [inicio: number, fim: number];

export interface Localidade {
  nome: string;
  /** Faixa dos 4 primeiros dígitos do código postal (CP4). */
  cp4: FaixaCodigoPostal;
  /** Freguesias da localidade. Se faltar, o campo bairro recebe o nome da localidade. */
  freguesias?: readonly string[];
  /** Ruas e avenidas conhecidas, com o tipo (Rua, Avenida...). */
  ruas?: readonly string[];
}

export interface DadosDistrito {
  /** Código ISO 3166-2:PT sem o prefixo, como "11" para Lisboa. */
  codigo: string;
  nome: string;
  /** Indicativos da rede fixa, sem o zero. Lisboa 21, Porto 22, Coimbra 239. */
  indicativos: readonly number[];
  /** A primeira localidade é a capital do distrito. */
  localidades: readonly Localidade[];
}
