import type { Rng } from '../../../aleatorio.ts';
import { zeros } from '../../../nucleo.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesCodigoPostal } from '../../../tipos.ts';
import type { Localidade } from '../data/tipos.ts';
import { sortearDistrito, sortearLocalidade } from '../localidade.ts';

/** Código postal da localidade, no formato 0000-000. */
export function codigoPostalDaLocalidade(rng: Rng, localidade: Localidade, formatado: boolean): string {
  const [inicio, fim] = localidade.cp4;
  const cp4 = zeros(rng.inteiro(inicio, fim), 4);
  const cp3 = zeros(rng.inteiro(0, 999), 3);
  return formatado ? `${cp4}-${cp3}` : `${cp4}${cp3}`;
}

/** Código postal fictício dentro da faixa de uma localidade do distrito. Ex. "1000-123". */
export const gerarCodigoPostal: Gerar<string, OpcoesCodigoPostal> = (rng, opcoes) => {
  const distrito = sortearDistrito(rng, opcoes.estado);
  return codigoPostalDaLocalidade(rng, sortearLocalidade(rng, distrito), opcoes.formatado !== false);
};
