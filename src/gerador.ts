import { criarRng } from './aleatorio.ts';
import { geradores } from './geradores/index.ts';
import { criarFuncao } from './nucleo.ts';
import type { Funcao, Gerar } from './nucleo.ts';
import type { OpcoesBase } from './tipos.ts';

type Geradores = typeof geradores;

export type GeradorComSeed = {
  [K in keyof Geradores]: Geradores[K] extends Gerar<infer T, infer O> ? Funcao<T, O> : never;
};

/**
 * Todos os geradores dividindo a mesma sequência aleatória.
 * Útil para montar um conjunto de dados repetível.
 *
 *   const g = gerador({ seed: 42 });
 *   g.nome(); g.cpf();
 */
export function gerador(opcoes: OpcoesBase = {}): GeradorComSeed {
  const rng = criarRng(opcoes.seed);
  const resultado: Record<string, unknown> = {};
  for (const [nome, gerar] of Object.entries(geradores)) {
    resultado[nome] = criarFuncao(gerar as Gerar<unknown, OpcoesBase>, rng);
  }
  return resultado as GeradorComSeed;
}
