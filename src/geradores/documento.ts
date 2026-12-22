import type { Gerar } from '../nucleo.ts';
import { obterPais } from '../paises/index.ts';
import type { OpcoesDocumento } from '../tipos.ts';

/**
 * Documento do país pelo nome. No Brasil, "cpf" ou "cnpj".
 * Sem `tipo`, devolve o documento da pessoa.
 */
export const gerarDocumento: Gerar<string, OpcoesDocumento> = (rng, opcoes) => {
  const pais = obterPais(opcoes.pais);
  const pedido = opcoes.tipo ?? pais.documentoDaPessoa;
  const chave = Object.keys(pais.documentos).find((nome) => nome.toLowerCase() === pedido.toLowerCase());
  const gerar = chave === undefined ? undefined : pais.documentos[chave];
  if (!gerar) {
    const lista = Object.keys(pais.documentos).join(', ');
    throw new Error(`ficticio-br: o país ${pais.codigo} não tem o documento "${pedido.toLowerCase()}". Documentos disponíveis: ${lista}.`);
  }
  // A opção alfanumerico só existe no CNPJ.
  const alfanumerico = opcoes.alfanumerico;
  if (alfanumerico && chave !== 'cnpj') {
    throw new Error('ficticio-br: alfanumerico só vale para o CNPJ, não para "' + chave + '".');
  }
  return gerar(rng, opcoes);
};
