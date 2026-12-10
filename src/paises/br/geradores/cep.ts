import type { Rng } from '../../../aleatorio.ts';
import { zeros } from '../../../nucleo.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesDocumentoGerador } from '../../../tipos.ts';
import type { Cidade, DadosEstado } from '../data/tipos.ts';
import { sortearCidade, sortearEstado } from '../localidade.ts';

export type OpcoesCep = OpcoesDocumentoGerador;

/** Monta um CEP dentro da faixa da cidade (ou do estado, se a cidade não tiver faixa). */
export function cepDaCidade(rng: Rng, estado: DadosEstado, cidade: Cidade, formatado: boolean): string {
  const [inicio, fim] = cidade.cep ?? estado.cep;
  const prefixo = zeros(rng.inteiro(inicio, fim), 5);
  const sufixo = zeros(rng.inteiro(0, 999), 3);
  return formatado ? `${prefixo}-${sufixo}` : `${prefixo}${sufixo}`;
}

/** CEP fictício dentro da faixa do estado. Ex. "40150-230". */
export const gerarCep: Gerar<string, OpcoesCep> = (rng, opcoes) => {
  const estado = sortearEstado(rng, opcoes.estado);
  const cidade = sortearCidade(rng, estado);
  return cepDaCidade(rng, estado, cidade, opcoes.formatado !== false);
};
