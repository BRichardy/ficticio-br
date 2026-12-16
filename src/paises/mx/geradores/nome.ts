import { APELIDOS, NOMES_FEMININOS, NOMES_MASCULINOS } from '../data/nomes.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesNome } from '../../../tipos.ts';

/** Nome mexicano fictício: nome próprio, apelido paterno e apelido materno. Ex. "José Hernández García". */
export const gerarNome: Gerar<string, OpcoesNome> = (rng, opcoes) => {
  const sexo = opcoes.sexo ?? (rng.chance(0.5) ? 'f' : 'm');
  const primeiro = rng.sortear(sexo === 'f' ? NOMES_FEMININOS : NOMES_MASCULINOS);
  if (opcoes.completo === false) return primeiro;

  const paterno = rng.sortear(APELIDOS);
  let materno = rng.sortear(APELIDOS);
  while (materno === paterno) materno = rng.sortear(APELIDOS);
  return `${primeiro} ${paterno} ${materno}`;
};
