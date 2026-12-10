import type { Rng } from '../../aleatorio.ts';
import { DADOS_ESTADOS } from './data/estados/index.ts';
import type { Cidade, DadosEstado } from './data/tipos.ts';
import { normalizar } from '../../nucleo.ts';
import { ESTADOS } from './tipos.ts';
import type { Estado } from './tipos.ts';

/** Valida e padroniza a sigla do estado. */
export function resolverEstado(estado: string): Estado {
  const uf = String(estado).trim().toUpperCase();
  if (!(ESTADOS as readonly string[]).includes(uf)) {
    throw new Error(`ficticio-br: estado desconhecido "${estado}". Use uma sigla como BA, SP ou RJ.`);
  }
  return uf as Estado;
}

/** Dados do estado pedido, ou de um estado qualquer se nenhum for pedido. */
export function sortearEstado(rng: Rng, estado?: string): DadosEstado {
  const uf = estado === undefined ? rng.sortear(ESTADOS) : resolverEstado(estado);
  return DADOS_ESTADOS[uf];
}

/** Cidade do estado. Se vier um nome, procura por ele sem ligar para acentos ou maiúsculas. */
export function sortearCidade(rng: Rng, dados: DadosEstado, nome?: string): Cidade {
  if (nome === undefined) {
    // A primeira cidade de cada arquivo é a capital. Ela aparece mais, como na vida real.
    const capital = dados.cidades[0];
    return capital && rng.chance(0.35) ? capital : rng.sortear(dados.cidades);
  }
  const alvo = normalizar(nome);
  const achada = dados.cidades.find((c) => normalizar(c.nome) === alvo);
  if (!achada) {
    const lista = dados.cidades.map((c) => c.nome).join(', ');
    throw new Error(`ficticio-br: cidade "${nome}" não existe nos dados de ${dados.uf}. Cidades disponíveis: ${lista}.`);
  }
  return achada;
}
