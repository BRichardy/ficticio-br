import type { Rng } from '../../aleatorio.ts';
import { normalizar } from '../../nucleo.ts';
import { DADOS_ESTADOS } from './data/estados/index.ts';
import type { Cidade, DadosEstado } from './data/tipos.ts';
import { ESTADOS } from './tipos.ts';

const LISTA_ESTADOS: readonly DadosEstado[] = ESTADOS.map((uf) => DADOS_ESTADOS[uf]);

/**
 * Acha o estado pela abreviação ("JAL", "cdmx"), pelo nome completo
 * ("Jalisco", "Ciudad de México") ou pela chave RENAPO da CURP ("JC", "DF").
 */
export function resolverEstado(entrada: string): DadosEstado {
  const alvo = normalizar(String(entrada));
  const achado = LISTA_ESTADOS.find(
    (d) =>
      normalizar(d.abreviatura) === alvo ||
      normalizar(d.nome) === alvo ||
      normalizar(d.claveCurp) === alvo,
  );
  if (!achado) {
    const lista = ESTADOS.join(', ');
    throw new Error(
      `ficticio-br: estado desconhecido "${entrada}" no México. ` +
        `Use a abreviação (${lista}), o nome completo ou a chave da CURP.`,
    );
  }
  return achado;
}

/** Estado pedido, ou um qualquer. */
export function sortearEstado(rng: Rng, estado?: string): DadosEstado {
  return estado === undefined ? rng.sortear(LISTA_ESTADOS) : resolverEstado(estado);
}

/** Cidade do estado. A capital aparece mais. Se vier um nome, procura sem ligar para acentos. */
export function sortearCidade(rng: Rng, estado: DadosEstado, nome?: string): Cidade {
  if (nome === undefined) {
    const capital = estado.cidades[0];
    return capital && rng.chance(0.35) ? capital : rng.sortear(estado.cidades);
  }
  const alvo = normalizar(nome);
  const achada = estado.cidades.find((c) => normalizar(c.nome) === alvo);
  if (!achada) {
    const lista = estado.cidades.map((c) => c.nome).join(', ');
    throw new Error(
      `ficticio-br: cidade "${nome}" não existe nos dados de ${estado.nome}. Cidades disponíveis: ${lista}.`,
    );
  }
  return achada;
}

/** Acha o estado que tem uma cidade com esse nome. Usado quando só a cidade é informada. */
export function estadoDaCidade(nome: string): DadosEstado {
  const alvo = normalizar(nome);
  const achado = LISTA_ESTADOS.find((d) => d.cidades.some((c) => normalizar(c.nome) === alvo));
  if (!achado) {
    const lista = LISTA_ESTADOS.flatMap((d) => d.cidades.map((c) => c.nome)).join(', ');
    throw new Error(
      `ficticio-br: cidade "${nome}" não existe nos dados do México. Cidades disponíveis: ${lista}.`,
    );
  }
  return achado;
}
