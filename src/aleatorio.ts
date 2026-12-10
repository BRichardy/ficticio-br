/**
 * Gerador de números pseudoaleatórios pequeno, sem dependências.
 * mulberry32 para os números, um hash simples (cyrb53) para transformar a seed.
 */

export interface Rng {
  /** Número em [0, 1). */
  proximo(): number;
  /** Inteiro entre min e max, ambos incluídos. */
  inteiro(min: number, max: number): number;
  /** Um item qualquer da lista. */
  sortear<T>(lista: readonly T[]): T;
  /** Sequência de dígitos (0 a 9). */
  digitos(quantidade: number): number[];
  /** true com a probabilidade dada (0 a 1). */
  chance(probabilidade: number): boolean;
}

function hash(texto: string): number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0) ^ (h1 >>> 0);
}

/** Cria um Rng. Sem seed, usa Math.random. */
export function criarRng(seed?: number | string): Rng {
  let estado =
    seed === undefined ? Math.floor(Math.random() * 2 ** 32) >>> 0 : hash(String(seed)) >>> 0;

  const proximo = (): number => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const inteiro = (min: number, max: number): number =>
    min + Math.floor(proximo() * (max - min + 1));

  return {
    proximo,
    inteiro,
    sortear<T>(lista: readonly T[]): T {
      if (lista.length === 0) throw new Error('ficticio-br: lista vazia');
      return lista[inteiro(0, lista.length - 1)] as T;
    },
    digitos(quantidade: number): number[] {
      return Array.from({ length: quantidade }, () => inteiro(0, 9));
    },
    chance(probabilidade: number): boolean {
      return proximo() < probabilidade;
    },
  };
}
