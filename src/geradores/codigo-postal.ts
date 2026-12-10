import type { Gerar } from '../nucleo.ts';
import { obterPais } from '../paises/index.ts';
import type { OpcoesCodigoPostal } from '../tipos.ts';

/** Código postal do país. No Brasil, o CEP. */
export const gerarCodigoPostal: Gerar<string, OpcoesCodigoPostal> = (rng, opcoes) =>
  obterPais(opcoes.pais).gerarCodigoPostal(rng, opcoes);
