import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesTelefone } from '../../../tipos.ts';
import { sortearEstado } from '../localidade.ts';

/** Monta o formato mexicano: (55) 1234-5678 para LADA de 2 dígitos e (998) 123-4567 para LADA de 3. */
function formatarTelefone(lada: string, local: string): string {
  return lada.length === 2
    ? `(${lada}) ${local.slice(0, 4)}-${local.slice(4)}`
    : `(${lada}) ${local.slice(0, 3)}-${local.slice(3)}`;
}

/**
 * Telefone mexicano de 10 dígitos com LADA real de uma cidade do estado.
 * Fixo e celular usam o mesmo formato atual. Ex. "(55) 1234-5678".
 */
export const gerarTelefone: Gerar<string, OpcoesTelefone> = (rng, opcoes) => {
  const estado = sortearEstado(rng, opcoes.estado);
  const cidade = rng.sortear(estado.cidades);
  const lada = String(cidade.lada);
  const tamanhoLocal = 10 - lada.length;
  const local = `${rng.inteiro(2, 9)}${rng.digitos(tamanhoLocal - 1).join('')}`;
  return opcoes.formatado === false ? `${lada}${local}` : formatarTelefone(lada, local);
};
