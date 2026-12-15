import type { Rng } from '../../aleatorio.ts';
import { normalizar } from '../../nucleo.ts';
import { DISTRITOS } from './data/distritos.ts';
import type { DadosDistrito, Localidade } from './data/tipos.ts';

/**
 * Acha o distrito pelo nome ("Lisboa", "evora") ou pelo código ISO ("11" ou "PT-11").
 */
export function resolverDistrito(entrada: string): DadosDistrito {
  const alvo = normalizar(String(entrada)).replace(/^pt-/, '');
  const achado = DISTRITOS.find((d) => d.codigo === alvo || normalizar(d.nome) === alvo);
  if (!achado) {
    const lista = DISTRITOS.map((d) => d.nome).join(', ');
    throw new Error(`ficticio-br: distrito desconhecido "${entrada}" em Portugal. Use o nome ou o código ISO. Distritos: ${lista}.`);
  }
  return achado;
}

/** Distrito pedido, ou um qualquer. */
export function sortearDistrito(rng: Rng, estado?: string): DadosDistrito {
  return estado === undefined ? rng.sortear(DISTRITOS) : resolverDistrito(estado);
}

/** Localidade do distrito. A capital do distrito aparece mais. */
export function sortearLocalidade(rng: Rng, distrito: DadosDistrito, nome?: string): Localidade {
  if (nome === undefined) {
    const capital = distrito.localidades[0];
    return capital && rng.chance(0.35) ? capital : rng.sortear(distrito.localidades);
  }
  const alvo = normalizar(nome);
  const achada = distrito.localidades.find((l) => normalizar(l.nome) === alvo);
  if (!achada) {
    const lista = distrito.localidades.map((l) => l.nome).join(', ');
    throw new Error(`ficticio-br: localidade "${nome}" não existe nos dados de ${distrito.nome}. Localidades disponíveis: ${lista}.`);
  }
  return achada;
}
