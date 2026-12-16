import type { Gerar } from '../nucleo.ts';
import { obterPais } from '../paises/index.ts';
import type { OpcoesBase, OpcoesEstado, OpcoesFormato, OpcoesPais, Pessoa, Sexo } from '../tipos.ts';
import { gerarEmail } from './email.ts';
import { gerarNascimento } from './nascimento.ts';

export interface OpcoesPessoa extends OpcoesBase, OpcoesPais, OpcoesFormato, OpcoesEstado {
  sexo?: Sexo;
  /** Cidade dentro do estado, como em endereco. */
  cidade?: string;
}

/** Pessoa fictícia completa. Tudo combina com o mesmo estado ou região. */
export const gerarPessoa: Gerar<Pessoa, OpcoesPessoa> = (rng, opcoes) => {
  const pais = obterPais(opcoes.pais);
  const sexo: Sexo = opcoes.sexo ?? (rng.chance(0.5) ? 'f' : 'm');
  const estado = pais.sortearRegiao ? pais.sortearRegiao(rng, opcoes.estado) : opcoes.estado;

  const nome = pais.gerarNome(rng, { sexo });
  const nascimento = gerarNascimento(rng, {});
  const comum = { estado, formatado: opcoes.formatado, nome, nascimento, sexo };
  const documento = (pais.documentos[pais.documentoDaPessoa] as NonNullable<(typeof pais.documentos)[string]>)(rng, comum);
  const email = gerarEmail(rng, { nome, pais: pais.codigo });
  const telefone = pais.gerarTelefone(rng, { ...comum, tipo: 'celular' });
  const endereco = pais.gerarEndereco(rng, { ...comum, cidade: opcoes.cidade });

  // A ordem das chaves é a ordem da saída em JSON. O documento fica depois do nascimento.
  return { nome, sexo, nascimento, [pais.documentoDaPessoa]: documento, email, telefone, endereco } as unknown as Pessoa;
};
