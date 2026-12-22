/**
 * Tipos que valem para qualquer país.
 * Os tipos que só existem no Brasil ficam em src/paises/br.
 */
import type { EstadoEntrada } from './paises/br/tipos.ts';

export type Sexo = 'f' | 'm';

/** Opções que todo gerador aceita. / Options every generator accepts. */
export interface OpcoesBase {
  /** Mesma semente, mesma saída. Number or string. */
  seed?: number | string;
}

export interface OpcoesFormato {
  /** Com pontos, traços e parênteses. Padrão true. */
  formatado?: boolean;
}

export interface OpcoesEstado {
  /**
   * Limita o resultado a um estado (ou província, ou região, conforme o país).
   * No Brasil use a sigla, como "BA".
   */
  estado?: EstadoEntrada | (string & {});
}

export interface OpcoesPais {
  /** Código do país com 2 letras (ISO 3166-1), como "BR". Padrão "BR". */
  pais?: string;
}

export interface OpcoesNome extends OpcoesBase, OpcoesPais {
  /** "f" ou "m". Se faltar, sorteia. */
  sexo?: Sexo;
  /** Quando false, devolve só o primeiro nome. Padrão true. */
  completo?: boolean;
}

export interface OpcoesTelefone extends OpcoesBase, OpcoesPais, OpcoesFormato, OpcoesEstado {
  /** "celular" ou "fixo". Padrão "celular". */
  tipo?: 'celular' | 'fixo';
}

export interface OpcoesCodigoPostal extends OpcoesBase, OpcoesPais, OpcoesFormato, OpcoesEstado {}

export interface OpcoesEndereco extends OpcoesBase, OpcoesPais, OpcoesFormato, OpcoesEstado {
  /** Nome da cidade dentro do estado. Precisa existir nos dados do país. */
  cidade?: string;
}

/** Opções de um documento específico, como cpf ou cnpj. O país já foi escolhido. */
export interface OpcoesDocumentoGerador extends OpcoesBase, OpcoesFormato, OpcoesEstado {}

/** Opções do documento() genérico. */
export interface OpcoesDocumento extends OpcoesDocumentoGerador, OpcoesPais {
  /** Qual documento gerar, como "cpf" ou "cnpj". Se faltar, usa o documento da pessoa do país. */
  tipo?: string;
  /** Nome completo, para documentos que dependem do nome, como a CURP. */
  nome?: string;
  /** Só para o CNPJ. Gera o CNPJ alfanumérico, com letras maiúsculas na raiz. Padrão false. */
  alfanumerico?: boolean;
  /** Data de nascimento AAAA-MM-DD, para documentos que dependem dela. */
  nascimento?: string;
  /** Sexo, para documentos que dependem dele. */
  sexo?: Sexo;
  /** Gera um RFC de pessoa moral (12 caracteres) quando true. */
  moral?: boolean;
}

export interface Endereco {
  logradouro: string;
  numero: string;
  /** Só aparece em parte dos endereços. */
  complemento?: string;
  bairro: string;
  cidade: string;
  /** Estado, província ou região. No Brasil, a sigla. */
  estado: string;
  /** Código postal. No Brasil, o CEP. */
  cep: string;
}

export interface PessoaBase {
  nome: string;
  sexo: Sexo;
  /** AAAA-MM-DD */
  nascimento: string;
  email: string;
  /** Celular. */
  telefone: string;
  endereco: Endereco;
}

/**
 * Pessoa fictícia. O documento da pessoa tem o nome que o país define:
 * "cpf" no Brasil, "nif" em Portugal e "curp" no México.
 */
export type Pessoa = PessoaBase & {
  cpf?: string;
  nif?: string;
  curp?: string;
  [documento: string]: string | Endereco | Sexo | undefined;
};
