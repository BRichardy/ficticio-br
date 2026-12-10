import type { Gerar } from '../nucleo.ts';
import { obterPais } from '../paises/index.ts';
import type { OpcoesNome } from '../tipos.ts';

/** Nome fictício no costume do país. Ex. "Juliana Costa Almeida". */
export const gerarNome: Gerar<string, OpcoesNome> = (rng, opcoes) =>
  obterPais(opcoes.pais).gerarNome(rng, opcoes);
