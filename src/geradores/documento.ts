import type { Gerar } from '../nucleo.ts';
import { obterPais } from '../paises/index.ts';
import type { OpcoesDocumento } from '../tipos.ts';

/**
 * Documento do país pelo nome. No Brasil, "cpf" ou "cnpj".
 * Sem `tipo`, devolve o documento da pessoa.
 */
export const gerarDocumento: Gerar<string, OpcoesDocumento> = (rng, opcoes) => {
  const pais = obterPais(opcoes.pais);
  const tipo = (opcoes.tipo ?? pais.documentoDaPessoa).toLowerCase();
  const gerar = pais.documentos[tipo];
  if (!gerar) {
    const lista = Object.keys(pais.documentos).join(', ');
    throw new Error(`ficticio-br: o país ${pais.codigo} não tem o documento "${tipo}". Documentos disponíveis: ${lista}.`);
  }
  return gerar(rng, opcoes);
};
