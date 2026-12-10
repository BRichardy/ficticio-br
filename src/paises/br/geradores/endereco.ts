import { BAIRROS_GENERICOS, LOGRADOUROS, TIPOS_COMPLEMENTO } from '../data/logradouros.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { Endereco, OpcoesEndereco } from '../../../tipos.ts';
import { sortearCidade, sortearEstado } from '../localidade.ts';
import { cepDaCidade } from './cep.ts';

/** Endereço fictício. Cidade, bairro e CEP combinam com o estado. */
export const gerarEndereco: Gerar<Endereco, OpcoesEndereco> = (rng, opcoes) => {
  const estado = sortearEstado(rng, opcoes.estado);
  const cidade = sortearCidade(rng, estado, opcoes.cidade);

  const usaRuaDaCidade = cidade.ruas !== undefined && rng.chance(0.5);
  const logradouro = rng.sortear(usaRuaDaCidade ? (cidade.ruas ?? LOGRADOUROS) : LOGRADOUROS);
  const bairro = rng.sortear(cidade.bairros ?? BAIRROS_GENERICOS);
  const numero = rng.chance(0.08) ? 's/n' : String(rng.inteiro(1, 2999));
  const comComplemento = rng.chance(0.3);
  const complemento = comComplemento
    ? `${rng.sortear(TIPOS_COMPLEMENTO)} ${rng.inteiro(1, 12)}${rng.chance(0.5) ? '0' + rng.inteiro(1, 4) : ''}`
    : undefined;

  return {
    logradouro,
    numero,
    ...(complemento ? { complemento } : {}),
    bairro,
    cidade: cidade.nome,
    estado: estado.uf,
    cep: cepDaCidade(rng, estado, cidade, opcoes.formatado !== false),
  };
};
