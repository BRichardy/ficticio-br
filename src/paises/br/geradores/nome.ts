import { NOMES_FEMININOS, NOMES_MASCULINOS, SOBRENOMES } from '../data/nomes.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesNome } from '../../../tipos.ts';

/** Nome (e sobrenomes) fictício. Ex. "Juliana Costa Almeida". */
export const gerarNome: Gerar<string, OpcoesNome> = (rng, opcoes) => {
  const sexo = opcoes.sexo ?? (rng.chance(0.5) ? 'f' : 'm');
  const primeiro = rng.sortear(sexo === 'f' ? NOMES_FEMININOS : NOMES_MASCULINOS);
  if (opcoes.completo === false) return primeiro;

  const primeiroSobrenome = rng.sortear(SOBRENOMES);
  let segundo = rng.sortear(SOBRENOMES);
  while (segundo === primeiroSobrenome) segundo = rng.sortear(SOBRENOMES);
  return `${primeiro} ${primeiroSobrenome} ${segundo}`;
};
