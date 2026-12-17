import { geradores } from './geradores/index.ts';
import { criarFuncao } from './nucleo.ts';

// Funções públicas. Cada uma aceita seed, quantidade e as opções do seu gerador.
// Os geradores com pais usam o Brasil por padrão. cpf, cnpj e cep são só do Brasil.
export const nome = criarFuncao(geradores.nome);
export const cpf = criarFuncao(geradores.cpf);
export const cnpj = criarFuncao(geradores.cnpj);
export const telefone = criarFuncao(geradores.telefone);
export const celular = criarFuncao(geradores.celular);
export const cep = criarFuncao(geradores.cep);
export const codigoPostal = criarFuncao(geradores.codigoPostal);
export const documento = criarFuncao(geradores.documento);
export const endereco = criarFuncao(geradores.endereco);
export const email = criarFuncao(geradores.email);
export const nascimento = criarFuncao(geradores.nascimento);
export const pessoa = criarFuncao(geradores.pessoa);
export const empresa = criarFuncao(geradores.empresa);

export { gerador } from './gerador.ts';
export type { GeradorComSeed } from './gerador.ts';
export { json } from './json.ts';
export { php, FORMATOS_PHP } from './php.ts';
export type { FormatoPhp, OpcoesPhp } from './php.ts';
export { csv, SEPARADORES_CSV } from './csv.ts';
export type { OpcoesCsv, SeparadorCsv } from './csv.ts';
export { sql, DIALETOS } from './sql.ts';
export type { Dialeto, OpcoesSql } from './sql.ts';
export { TIPOS_GERADOR } from './geradores/index.ts';
export type { TipoGerador } from './geradores/index.ts';

// Validadores, úteis para testar o seu próprio código.
export { cpfValido } from './paises/br/geradores/cpf.ts';
export { cnpjValido } from './paises/br/geradores/cnpj.ts';
export { inscricaoEstadualValida, UFS_COM_IE_VALIDADA } from './paises/br/geradores/inscricao-estadual.ts';

// Países. Para incluir um país novo, veja "Como adicionar um país" no CONTRIBUTING.pt-BR.md.
export { listarPaises, obterPais, registrarPais, PAIS_PADRAO } from './paises/index.ts';
export type { Pais } from './paises/tipos.ts';
export type { Gerar } from './nucleo.ts';
export type { Rng } from './aleatorio.ts';

// Tipos que valem para qualquer país
export type {
  Endereco,
  OpcoesBase,
  OpcoesCodigoPostal,
  OpcoesDocumento,
  OpcoesDocumentoGerador,
  OpcoesEndereco,
  OpcoesEstado,
  OpcoesFormato,
  OpcoesNome,
  OpcoesPais,
  OpcoesTelefone,
  Pessoa,
  PessoaBase,
  Sexo,
} from './tipos.ts';
export type { OpcoesEmail } from './geradores/email.ts';
export type { OpcoesNascimento } from './geradores/nascimento.ts';
export type { OpcoesPessoa } from './geradores/pessoa.ts';

// Empresas (Brasil)
export { CNAES } from './paises/br/data/empresas.ts';
export type { Cnae } from './paises/br/data/empresas.ts';
export type {
  Empresa,
  NaturezaJuridica,
  OpcoesEmpresa,
  Porte,
  Socio,
} from './paises/br/geradores/empresa.ts';

// Brasil
export { ESTADOS } from './paises/br/tipos.ts';
export type { Estado, EstadoEntrada } from './paises/br/tipos.ts';
export type { OpcoesCep } from './paises/br/geradores/cep.ts';
export type { OpcoesCnpj } from './paises/br/geradores/cnpj.ts';
export type { OpcoesCpf } from './paises/br/geradores/cpf.ts';
export { DADOS_ESTADOS } from './paises/br/data/estados/index.ts';
export type { Cidade, DadosEstado } from './paises/br/data/tipos.ts';

// México
export { curpValido } from './paises/mx/geradores/curp.ts';
export { rfcValido } from './paises/mx/geradores/rfc.ts';
export { ESTADOS as ESTADOS_MX } from './paises/mx/tipos.ts';
export type { Estado as EstadoMX, EstadoEntrada as EstadoEntradaMX } from './paises/mx/tipos.ts';
export type { OpcoesCurp } from './paises/mx/geradores/curp.ts';
export type { OpcoesRfc } from './paises/mx/geradores/rfc.ts';
export { DADOS_ESTADOS as DADOS_ESTADOS_MX } from './paises/mx/data/estados/index.ts';
export type { Cidade as CidadeMX, DadosEstado as DadosEstadoMX } from './paises/mx/data/tipos.ts';
