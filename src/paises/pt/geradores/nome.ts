import { APELIDOS, NOMES_FEMININOS, NOMES_MASCULINOS } from '../data/nomes.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesNome } from '../../../tipos.ts';

/** Nome português fictício: nome próprio e dois apelidos. Ex. "Inês Martins Ferreira". */
export const gerarNome: Gerar<string, OpcoesNome> = (rng, opcoes) => {
  const sexo = opcoes.sexo ?? (rng.chance(0.5) ? 'f' : 'm');
  const proprio = rng.sortear(sexo === 'f' ? NOMES_FEMININOS : NOMES_MASCULINOS);
  if (opcoes.completo === false) return proprio;

  const primeiro = rng.sortear(APELIDOS);
  let segundo = rng.sortear(APELIDOS);
  while (segundo === primeiro) segundo = rng.sortear(APELIDOS);
  return `${proprio} ${primeiro} ${segundo}`;
};
