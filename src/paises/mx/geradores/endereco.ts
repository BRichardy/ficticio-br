import type { Gerar } from '../../../nucleo.ts';
import type { Endereco, OpcoesEndereco } from '../../../tipos.ts';
import { COLONIAS_GENERICAS, LOGRADOUROS, TIPOS_COMPLEMENTO } from '../data/logradouros.ts';
import { estadoDaCidade, sortearCidade, sortearEstado } from '../localidade.ts';
import { codigoPostalDaCidade } from './codigo-postal.ts';

/**
 * Endereço mexicano fictício. Cidade, colônia e código postal combinam com o estado.
 * Com `cidade` e sem `estado`, procura a cidade em todos os estados.
 */
export const gerarEndereco: Gerar<Endereco, OpcoesEndereco> = (rng, opcoes) => {
  const estado =
    opcoes.estado === undefined && opcoes.cidade !== undefined
      ? estadoDaCidade(opcoes.cidade)
      : sortearEstado(rng, opcoes.estado);
  const cidade = sortearCidade(rng, estado, opcoes.cidade);

  const usaRuaDaCidade = cidade.ruas !== undefined && rng.chance(0.5);
  const logradouro = rng.sortear(usaRuaDaCidade ? (cidade.ruas ?? LOGRADOUROS) : LOGRADOUROS);
  const bairro = rng.sortear(cidade.bairros ?? COLONIAS_GENERICAS);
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
    estado: estado.abreviatura,
    cep: codigoPostalDaCidade(rng, estado, cidade),
  };
};
