import type { Rng } from '../../../aleatorio.ts';
import { zeros } from '../../../nucleo.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesCodigoPostal } from '../../../tipos.ts';
import type { Cidade, DadosEstado } from '../data/tipos.ts';
import { sortearCidade, sortearEstado } from '../localidade.ts';

/** Código postal de 5 dígitos dentro da faixa da cidade. O México não usa máscara. */
export function codigoPostalDaCidade(rng: Rng, estado: DadosEstado, cidade: Cidade): string {
  const [inicio, fim] = cidade.cep ?? estado.cep;
  return zeros(rng.inteiro(inicio, fim), 5);
}

/** Código postal fictício de 5 dígitos. Ex. "44100". */
export const gerarCodigoPostal: Gerar<string, OpcoesCodigoPostal> = (rng, opcoes) => {
  const estado = sortearEstado(rng, opcoes.estado);
  const cidade = sortearCidade(rng, estado);
  return codigoPostalDaCidade(rng, estado, cidade);
};
