/**
 * Registro de geradores. Para criar um novo, adicione o arquivo nesta pasta
 * e inclua uma linha aqui e outra em src/index.ts.
 * Geradores que só existem em um país, como cpf, cnpj e cep, vêm de src/paises/<país>.
 */
import { gerarCep } from '../paises/br/geradores/cep.ts';
import { gerarCnpj } from '../paises/br/geradores/cnpj.ts';
import { gerarEmpresa } from '../paises/br/geradores/empresa.ts';
import { gerarCpf } from '../paises/br/geradores/cpf.ts';
import { gerarCodigoPostal } from './codigo-postal.ts';
import { gerarDocumento } from './documento.ts';
import { gerarEmail } from './email.ts';
import { gerarEndereco } from './endereco.ts';
import { gerarNascimento } from './nascimento.ts';
import { gerarNome } from './nome.ts';
import { gerarPessoa } from './pessoa.ts';
import { gerarCelular, gerarTelefone } from './telefone.ts';

export const geradores = {
  nome: gerarNome,
  cpf: gerarCpf,
  cnpj: gerarCnpj,
  documento: gerarDocumento,
  telefone: gerarTelefone,
  celular: gerarCelular,
  cep: gerarCep,
  codigoPostal: gerarCodigoPostal,
  endereco: gerarEndereco,
  email: gerarEmail,
  nascimento: gerarNascimento,
  pessoa: gerarPessoa,
  empresa: gerarEmpresa,
} as const;

export type TipoGerador = keyof typeof geradores;
export const TIPOS_GERADOR = Object.keys(geradores) as TipoGerador[];
