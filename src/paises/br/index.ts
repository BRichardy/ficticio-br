import type { Pais } from '../tipos.ts';
import { gerarCep } from './geradores/cep.ts';
import { gerarCnpj } from './geradores/cnpj.ts';
import { gerarCpf } from './geradores/cpf.ts';
import { gerarEndereco } from './geradores/endereco.ts';
import { gerarNome } from './geradores/nome.ts';
import { gerarTelefone } from './geradores/telefone.ts';
import { sortearEstado } from './localidade.ts';

/** O módulo do Brasil. Use como modelo para um país novo. */
export const brasil: Pais = {
  codigo: 'BR',
  nome: 'Brasil',
  gerarNome,
  gerarTelefone,
  gerarCodigoPostal: gerarCep,
  gerarEndereco,
  documentos: { cpf: gerarCpf, cnpj: gerarCnpj },
  documentoDaPessoa: 'cpf',
  sortearRegiao: (rng, estado) => sortearEstado(rng, estado).uf,
};
