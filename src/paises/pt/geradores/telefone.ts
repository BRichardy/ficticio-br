import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesTelefone } from '../../../tipos.ts';
import { sortearDistrito } from '../localidade.ts';

/** Prefixos das redes móveis. */
const PREFIXOS_MOVEIS = [91, 92, 93, 96] as const;

function agrupar(numero: string): string {
  return numero.replace(/^(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');
}

/**
 * Telefone português com 9 dígitos, sem o +351.
 * Móvel começa por 91, 92, 93 ou 96. Fixo usa o indicativo do distrito. Ex. "912 345 678".
 */
export const gerarTelefone: Gerar<string, OpcoesTelefone> = (rng, opcoes) => {
  const formatado = opcoes.formatado !== false;
  let numero: string;

  if (opcoes.tipo === 'fixo') {
    const indicativo = String(rng.sortear(sortearDistrito(rng, opcoes.estado).indicativos));
    numero = `${indicativo}${rng.inteiro(2, 9)}${rng.digitos(8 - indicativo.length).join('')}`;
  } else {
    if (opcoes.estado !== undefined) sortearDistrito(rng, opcoes.estado); // valida o distrito
    numero = `${rng.sortear(PREFIXOS_MOVEIS)}${rng.digitos(7).join('')}`;
  }

  return formatado ? agrupar(numero) : numero;
};
