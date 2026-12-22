import type { Rng } from '../../../aleatorio.ts';
import type { Gerar } from '../../../nucleo.ts';
import { normalizar } from '../../../nucleo.ts';
import { obterPais, PAIS_PADRAO } from '../../index.ts';
import type { Endereco, OpcoesBase, OpcoesEstado, OpcoesFormato, Pessoa } from '../../../tipos.ts';
import { DOMINIOS_EXEMPLO } from '../../../geradores/email.ts';
import { gerarNascimento } from '../../../geradores/nascimento.ts';
import { gerarPessoa } from '../../../geradores/pessoa.ts';
import { CNAES, PALAVRAS_EMPRESA, RAMOS_EMPRESA } from '../data/empresas.ts';
import type { Cnae } from '../data/empresas.ts';
import { SOBRENOMES } from '../data/nomes.ts';
import { sortearEstado } from '../localidade.ts';
import type { Estado } from '../tipos.ts';
import { formatarCnpj, gerarCnpj } from './cnpj.ts';
import { gerarEndereco } from './endereco.ts';
import { gerarInscricaoEstadual } from './inscricao-estadual.ts';
import { gerarTelefone } from './telefone.ts';

export type Porte = 'MEI' | 'ME' | 'EPP' | 'DEMAIS';

export interface NaturezaJuridica {
  /** Código da tabela de naturezas jurídicas da CONCLA, como "206-2". */
  codigo: string;
  descricao: string;
}

export interface Socio {
  nome: string;
  cpf: string;
  /** Qualificação no quadro societário, como "Sócio-Administrador". */
  qualificacao: string;
}

export interface Empresa {
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  /** Inscrição estadual da UF do endereço, só com dígitos, com dígitos verificadores válidos. */
  inscricaoEstadual: string;
  cnaePrincipal: Cnae;
  naturezaJuridica: NaturezaJuridica;
  porte: Porte;
  /** AAAA-MM-DD */
  dataAbertura: string;
  email: string;
  site: string;
  /** Fixo ou celular, com DDD do estado. */
  telefone: string;
  endereco: Endereco;
  /** Só aparece quando a opção socios é usada. */
  socios?: Socio[];
}

export interface OpcoesEmpresa extends OpcoesBase, OpcoesFormato, OpcoesEstado {
  /** Só o Brasil. Outro país dá erro. */
  pais?: string;
  /** Cidade dentro do estado, como em endereco. */
  cidade?: string;
  /** Fixa o porte. Sem isto, sorteia. */
  porte?: Porte;
  /** Gera o CNPJ alfanumérico, com letras maiúsculas na raiz. Padrão false. */
  alfanumerico?: boolean;
  /**
   * Inclui a lista de sócios. true sorteia de 1 a 3 sócios, um número fixa a quantidade.
   * Sem isto, o campo socios não aparece.
   */
  socios?: boolean | number;
}

const NATUREZAS = {
  limitada: { codigo: '206-2', descricao: 'Sociedade Empresária Limitada' },
  saFechada: { codigo: '205-4', descricao: 'Sociedade Anônima Fechada' },
  saAberta: { codigo: '204-6', descricao: 'Sociedade Anônima Aberta' },
  individual: { codigo: '213-5', descricao: 'Empresário (Individual)' },
} as const satisfies Record<string, NaturezaJuridica>;

const QUALIFICACOES = ['Sócio-Administrador', 'Sócio', 'Sócio', 'Administrador'] as const;

/** Primeiro ano possível de abertura. O último é fixo, como em nascimento, para a seed não depender do ano atual. */
const ANO_MIN_ABERTURA = 1980;
const ANO_MAX_ABERTURA = 2024;

/** O gerador de empresa é só do Brasil, então a pessoa sempre tem CPF. */
function cpfObrigatorio(pessoa: Pessoa): string {
  if (pessoa.cpf === undefined) throw new Error('ficticio-br: pessoa brasileira sem CPF.');
  return pessoa.cpf;
}

/** Outro sobrenome, diferente do primeiro, para não sair "Silva e Silva". */
function outroSobrenome(rng: Rng, primeiro: string): string {
  let outro = rng.sortear(SOBRENOMES);
  while (outro === primeiro) outro = rng.sortear(SOBRENOMES);
  return outro;
}

function sortearPorte(rng: Rng): Porte {
  const n = rng.proximo();
  if (n < 0.25) return 'MEI';
  if (n < 0.6) return 'ME';
  if (n < 0.8) return 'EPP';
  return 'DEMAIS';
}

/** Nome curto para e-mail e site, sem acentos nem símbolos. */
function apelido(texto: string): string {
  return normalizar(texto).replace(/[^a-z0-9]+/g, '');
}

function quantidadeDeSocios(valor: boolean | number | undefined): number {
  if (valor === undefined || valor === false) return 0;
  if (valor === true) return -1; // sorteia
  if (!Number.isInteger(valor) || valor < 0) {
    throw new Error('ficticio-br: socios precisa ser true, false ou um inteiro maior ou igual a zero');
  }
  return valor;
}

/**
 * Empresa fictícia brasileira. CNPJ e inscrição estadual saem com dígitos verificadores válidos.
 * Tudo combina com o mesmo estado: endereço, telefone e inscrição estadual.
 */
export const gerarEmpresa: Gerar<Empresa, OpcoesEmpresa> = (rng, opcoes) => {
  if (opcoes.pais !== undefined && String(opcoes.pais).trim().toUpperCase() !== PAIS_PADRAO) {
    obterPais(opcoes.pais); // dá o erro de país desconhecido, se for o caso
    throw new Error('ficticio-br: empresa só existe no Brasil.');
  }
  const formatado = opcoes.formatado !== false;
  const estado = sortearEstado(rng, opcoes.estado);
  const uf: Estado = estado.uf;
  const comum = { estado: uf, formatado: opcoes.formatado };

  const porte = opcoes.porte ?? sortearPorte(rng);
  if (!['MEI', 'ME', 'EPP', 'DEMAIS'].includes(porte)) {
    throw new Error(`ficticio-br: porte desconhecido "${String(porte)}". Use MEI, ME, EPP ou DEMAIS.`);
  }

  const palavra = rng.sortear(PALAVRAS_EMPRESA);
  const outra = rng.sortear(PALAVRAS_EMPRESA);
  const ramo = rng.sortear(RAMOS_EMPRESA);
  const sobrenome = rng.sortear(SOBRENOMES);
  const dono = gerarPessoa(rng, comum);

  let razaoSocial: string;
  let naturezaJuridica: NaturezaJuridica;
  let nomeFantasia: string;

  if (porte === 'MEI') {
    // O MEI é empresário individual, e a razão social é o nome da pessoa, às vezes seguido do CPF.
    const cpfSemFormato = cpfObrigatorio(dono).replace(/\D/g, '');
    razaoSocial = rng.chance(0.5) ? `${dono.nome} ${cpfSemFormato}` : dono.nome;
    naturezaJuridica = NATUREZAS.individual;
    nomeFantasia = rng.chance(0.5) ? `${palavra} ${ramo}` : dono.nome;
  } else if (porte === 'DEMAIS' && rng.chance(0.3)) {
    razaoSocial = `${palavra} ${ramo} S/A`;
    naturezaJuridica = rng.chance(0.2) ? NATUREZAS.saAberta : NATUREZAS.saFechada;
    nomeFantasia = palavra;
  } else if (rng.chance(0.2)) {
    // Empresário individual, que costuma usar o próprio nome.
    razaoSocial = rng.chance(0.5) ? `${dono.nome} ${ramo}` : dono.nome;
    naturezaJuridica = NATUREZAS.individual;
    nomeFantasia = `${palavra} ${ramo}`;
  } else {
    const base = rng.sortear([
      `${palavra} ${ramo}`,
      `${sobrenome} ${ramo}`,
      `${palavra} ${outra}`,
      `${sobrenome} e ${outroSobrenome(rng, sobrenome)}`,
    ]);
    razaoSocial = `${base} Ltda`;
    naturezaJuridica = NATUREZAS.limitada;
    nomeFantasia = rng.chance(0.5) ? palavra : `${palavra} ${ramo}`;
  }

  const cnpj = gerarCnpj(rng, { formatado: opcoes.formatado, alfanumerico: opcoes.alfanumerico });
  const inscricaoEstadual = gerarInscricaoEstadual(rng, uf);
  const cnae = rng.sortear(CNAES);
  // O MEI existe desde 2009.
  const dataAbertura = gerarNascimento(rng, { anoMin: porte === 'MEI' ? 2009 : ANO_MIN_ABERTURA, anoMax: ANO_MAX_ABERTURA });

  const dominio = rng.sortear(DOMINIOS_EXEMPLO);
  const usuario = rng.sortear(['contato', 'comercial', 'financeiro', 'atendimento', 'vendas']);
  const email = `${usuario}@${apelido(nomeFantasia)}.${dominio}`;
  const site = `https://www.${apelido(nomeFantasia)}.${dominio}`;

  const telefone = gerarTelefone(rng, { ...comum, tipo: rng.chance(0.6) ? 'fixo' : 'celular' });
  const endereco = gerarEndereco(rng, { ...comum, cidade: opcoes.cidade });

  const empresa: Empresa = {
    razaoSocial,
    nomeFantasia,
    cnpj: formatado ? formatarCnpj(cnpj.replace(/[.\-/]/g, '')) : cnpj,
    inscricaoEstadual,
    cnaePrincipal: { codigo: cnae.codigo, descricao: cnae.descricao },
    naturezaJuridica: { ...naturezaJuridica },
    porte,
    dataAbertura,
    email,
    site,
    telefone,
    endereco,
  };

  const qtd = quantidadeDeSocios(opcoes.socios);
  if (qtd !== 0) {
    // MEI é uma pessoa só, o próprio empresário.
    const n = porte === 'MEI' ? (qtd === -1 ? 1 : Math.min(qtd, 1)) : qtd === -1 ? rng.inteiro(1, 3) : qtd;
    empresa.socios = Array.from({ length: n }, (_, i) => {
      const p = i === 0 && porte === 'MEI' ? dono : gerarPessoa(rng, comum);
      return {
        nome: p.nome,
        cpf: cpfObrigatorio(p),
        qualificacao: porte === 'MEI' ? 'Empresário' : i === 0 ? 'Sócio-Administrador' : rng.sortear(QUALIFICACOES),
      };
    });
  }
  return empresa;
};
