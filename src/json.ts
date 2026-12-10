import { geradores } from './geradores/index.ts';
import type { TipoGerador } from './geradores/index.ts';
import { rodar } from './nucleo.ts';
import type { Gerar } from './nucleo.ts';
import type { OpcoesBase } from './tipos.ts';

type OpcoesDe<K extends TipoGerador> =
  (typeof geradores)[K] extends Gerar<unknown, infer O> ? O : never;

/**
 * Gera dados e devolve em JSON (texto). Com quantidade, vira uma lista.
 *
 *   json('pessoa', { quantidade: 3, seed: 42 })
 */
export function json<K extends TipoGerador>(
  tipo: K,
  opcoes?: OpcoesDe<K> & { quantidade?: number },
  espacos = 2,
): string {
  const gerar = geradores[tipo] as Gerar<unknown, OpcoesBase>;
  const valor = rodar(gerar, (opcoes ?? {}) as OpcoesBase & { quantidade?: number });
  return JSON.stringify(valor, null, espacos);
}
