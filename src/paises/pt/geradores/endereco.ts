import { normalizar } from '../../../nucleo.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { Endereco, OpcoesEndereco } from '../../../tipos.ts';
import { ARRUAMENTOS, COMPLEMENTOS } from '../data/logradouros.ts';
import { DISTRITOS } from '../data/distritos.ts';
import type { DadosDistrito } from '../data/tipos.ts';
import { sortearDistrito, sortearLocalidade } from '../localidade.ts';
import { codigoPostalDaLocalidade } from './codigo-postal.ts';

function distritoDaLocalidade(nome: string): DadosDistrito {
  const alvo = normalizar(nome);
  const achado = DISTRITOS.find((d) => d.localidades.some((l) => normalizar(l.nome) === alvo));
  if (!achado) {
    const lista = DISTRITOS.flatMap((d) => d.localidades.map((l) => l.nome)).join(', ');
    throw new Error(`ficticio-br: localidade "${nome}" não existe nos dados de Portugal. Localidades disponíveis: ${lista}.`);
  }
  return achado;
}

/**
 * Endereço português fictício. Localidade, freguesia e código postal combinam com o distrito.
 * Com `cidade` e sem `estado`, procura a localidade em todos os distritos.
 */
export const gerarEndereco: Gerar<Endereco, OpcoesEndereco> = (rng, opcoes) => {
  const distrito =
    opcoes.estado === undefined && opcoes.cidade !== undefined
      ? distritoDaLocalidade(opcoes.cidade)
      : sortearDistrito(rng, opcoes.estado);
  const localidade = sortearLocalidade(rng, distrito, opcoes.cidade);

  const usaRuaDaLocalidade = localidade.ruas !== undefined && rng.chance(0.5);
  const logradouro = rng.sortear(usaRuaDaLocalidade ? (localidade.ruas ?? ARRUAMENTOS) : ARRUAMENTOS);
  const numero = rng.chance(0.05) ? 's/n' : String(rng.inteiro(1, 300));
  const complemento = rng.chance(0.4) ? rng.sortear(COMPLEMENTOS) : undefined;

  return {
    logradouro,
    numero,
    ...(complemento ? { complemento } : {}),
    bairro: localidade.freguesias ? rng.sortear(localidade.freguesias) : localidade.nome,
    cidade: localidade.nome,
    estado: distrito.nome,
    cep: codigoPostalDaLocalidade(rng, localidade, opcoes.formatado !== false),
  };
};
