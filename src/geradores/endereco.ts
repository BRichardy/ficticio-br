import type { Gerar } from '../nucleo.ts';
import { obterPais } from '../paises/index.ts';
import type { Endereco, OpcoesEndereco } from '../tipos.ts';

/** Endereço fictício no formato do país. */
export const gerarEndereco: Gerar<Endereco, OpcoesEndereco> = (rng, opcoes) =>
  obterPais(opcoes.pais).gerarEndereco(rng, opcoes);
