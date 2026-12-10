import { criarRng } from './aleatorio.ts';
import type { Rng } from './aleatorio.ts';
import type { OpcoesBase } from './tipos.ts';

/**
 * Um gerador "de verdade" recebe o Rng e as opções e devolve um valor.
 * É isso que cada arquivo em src/geradores escreve.
 */
export type Gerar<T, O extends OpcoesBase> = (rng: Rng, opcoes: O) => T;

/** Função pública. Sem quantidade devolve um valor, com quantidade devolve uma lista. */
export interface Funcao<T, O extends OpcoesBase> {
  (opcoes?: O & { quantidade?: undefined }): T;
  (opcoes: O & { quantidade: number }): T[];
}

/** Roda um gerador uma vez, ou várias se houver quantidade. Usado por tudo que gera dados. */
export function rodar<T, O extends OpcoesBase>(
  gerar: Gerar<T, O>,
  opcoes: O & { quantidade?: number },
  rngFixo?: Rng,
): T | T[] {
  const rng = rngFixo ?? criarRng(opcoes.seed);
  const { quantidade } = opcoes;
  if (quantidade === undefined) return gerar(rng, opcoes);
  if (!Number.isInteger(quantidade) || quantidade < 0) {
    throw new Error('ficticio-br: quantidade precisa ser um inteiro maior ou igual a zero');
  }
  return Array.from({ length: quantidade }, () => gerar(rng, opcoes));
}

/**
 * Transforma um gerador em função pública, com seed e quantidade.
 * Se rngFixo for passado, todas as chamadas dividem a mesma sequência.
 */
export function criarFuncao<T, O extends OpcoesBase>(
  gerar: Gerar<T, O>,
  rngFixo?: Rng,
): Funcao<T, O> {
  const funcao = (opcoes: O & { quantidade?: number } = {} as O) => rodar(gerar, opcoes, rngFixo);
  return funcao as Funcao<T, O>;
}

/** Remove acentos e deixa em minúsculas. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}


/** Preenche com zeros à esquerda. */
export function zeros(valor: number, tamanho: number): string {
  return String(valor).padStart(tamanho, '0');
}
