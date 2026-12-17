import type { Rng } from '../../../aleatorio.ts';
import { gerarNascimento } from '../../../geradores/nascimento.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesDocumentoGerador, Sexo } from '../../../tipos.ts';
import type { DadosEstado } from '../data/tipos.ts';
import { resolverEstado, sortearEstado } from '../localidade.ts';
import { gerarNome } from './nome.ts';

export type OpcoesCurp = OpcoesDocumentoGerador & {
  /** Nome completo. Se faltar, gera um. */
  nome?: string;
  /** AAAA-MM-DD. Se faltar, gera uma data. */
  nascimento?: string;
  /** "f" ou "m". Se faltar, sorteia. */
  sexo?: Sexo;
};

/** Alfabeto da CURP. A Ñ ocupa uma posição própria, entre N e O. */
export const DICCIONARIO_CURP = '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';

const PARTICULAS = new Set([
  'DE', 'DEL', 'LA', 'LAS', 'LOS', 'Y', 'MC', 'MAC', 'VAN', 'VON', 'DA', 'DAS', 'DO', 'DOS', 'E',
]);

const CONSOANTES = 'BCDFGHJKLMNÑPQRSTVWXYZ';
const VOGAIS = 'AEIOU';
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** Deixa só letras maiúsculas, sem acentos, mas mantendo a Ñ. */
function limparTexto(texto: string): string {
  return texto
    .toUpperCase()
    .replace(/Ñ/g, '\u0001')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0001/g, 'Ñ')
    .replace(/[^A-ZÑ]/g, '');
}

/** Limpa a CURP mantendo os dígitos. */
function limparCurp(texto: string): string {
  return texto
    .toUpperCase()
    .replace(/Ñ/g, '\u0001')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0001/g, 'Ñ')
    .replace(/[^0-9A-ZÑ]/g, '');
}

function palavras(texto: string): string[] {
  return texto.split(/\s+/).map(limparTexto).filter(Boolean);
}

function semParticulas(lista: readonly string[]): string[] {
  const filtradas = lista.filter((p) => !PARTICULAS.has(p));
  return filtradas.length > 0 ? filtradas : [...lista];
}

/** Primeira letra do apelido, ignorando partículas como "de" e "la". */
export function primeiraLetra(texto: string): string {
  const lista = semParticulas(palavras(texto));
  return lista[0]?.[0] ?? 'X';
}

/** Primeira vogal interna do apelido, depois da primeira letra. */
export function primeiraVocalInterna(texto: string): string {
  const junto = semParticulas(palavras(texto)).join('');
  for (let i = 1; i < junto.length; i++) {
    const letra = junto[i];
    if (letra !== undefined && VOGAIS.includes(letra)) return letra;
  }
  return 'X';
}

/** Primeira consoante interna do apelido, depois da primeira letra. */
export function primeiraConsonanteInterna(texto: string): string {
  const junto = semParticulas(palavras(texto)).join('');
  for (let i = 1; i < junto.length; i++) {
    const letra = junto[i];
    if (letra !== undefined && CONSOANTES.includes(letra)) return letra;
  }
  return 'X';
}

export interface PartesDoNome {
  apellidoPaterno: string;
  apellidoMaterno: string;
  nomes: string;
}

/**
 * Separa um nome completo em apelido paterno, materno e nomes próprios.
 * O último sobrenome é o materno e o penúltimo é o paterno; partículas
 * ("de", "la", "del") acompanham o sobrenome seguinte.
 */
export function partesDoNome(nome: string): PartesDoNome {
  const lista = palavras(nome);
  if (lista.length === 0) return { apellidoPaterno: 'X', apellidoMaterno: 'X', nomes: 'X' };
  if (lista.length === 1) {
    const unico = lista[0] as string;
    return { apellidoPaterno: unico, apellidoMaterno: 'X', nomes: unico };
  }
  if (lista.length === 2) {
    return { apellidoPaterno: lista[1] as string, apellidoMaterno: 'X', nomes: lista[0] as string };
  }

  let i = lista.length - 1;
  while (i > 0 && PARTICULAS.has(lista[i - 1] as string)) i--;
  const apellidoMaterno = lista.slice(i).join(' ');

  let j = i - 1;
  while (j > 0 && PARTICULAS.has(lista[j - 1] as string)) j--;
  const apellidoPaterno = lista.slice(j, i).join(' ');
  const nomes = lista.slice(0, j).join(' ');
  return { apellidoPaterno, apellidoMaterno, nomes };
}

/** Se o primeiro nome for María ou José, a CURP usa o segundo nome. */
export function nomeParaCurp(nomes: string): string {
  const lista = semParticulas(palavras(nomes));
  const primeiro = lista[0];
  if (primeiro !== undefined && (primeiro === 'MARIA' || primeiro === 'JOSE') && lista.length > 1) {
    return lista[1] as string;
  }
  return primeiro ?? 'X';
}

/** Data AAAA-MM-DD no formato AAMMDD da CURP. */
export function dataCurp(nascimento: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nascimento);
  if (!match) {
    throw new Error(`ficticio-br: nascimento "${nascimento}" precisa estar no formato AAAA-MM-DD.`);
  }
  return `${(match[1] as string).slice(2)}${match[2] as string}${match[3] as string}`;
}

function homoclave(rng: Rng, ano: number): string {
  return ano < 2000 ? String(rng.inteiro(0, 9)) : rng.sortear(LETRAS);
}

/** Dígito verificador da CURP: módulo 10 com pesos 18 a 2. */
export function digitoVerificadorCurp(base17: string): number {
  const base = limparCurp(base17);
  if (base.length !== 17) {
    throw new Error('ficticio-br: a base da CURP precisa ter 17 caracteres.');
  }
  let soma = 0;
  for (let i = 0; i < 17; i++) {
    const letra = base[i] as string;
    const valor = DICCIONARIO_CURP.indexOf(letra);
    if (valor < 0) throw new Error(`ficticio-br: caractere inválido "${letra}" na CURP.`);
    soma += valor * (18 - i);
  }
  return (10 - (soma % 10)) % 10;
}

const CLAVES_CURP = new Set([
  'AS', 'BC', 'BS', 'CC', 'CH', 'CL', 'CM', 'CS', 'DF', 'DG', 'GR', 'GT', 'HG', 'JC', 'MC', 'MN',
  'MS', 'NE', 'NL', 'NT', 'OC', 'PL', 'QR', 'QT', 'SL', 'SP', 'SR', 'TC', 'TL', 'TS', 'VZ', 'YN', 'ZS',
]);

const REGEX_CURP = /^[A-ZÑ][AEIOUX][A-ZÑ]{2}\d{6}[HM][A-Z]{2}[BCDFGHJKLMNÑPQRSTVWXYZ]{3}[0-9A-ZÑ]\d$/;

/** Confere formato, chave de entidade, data e dígito verificador de uma CURP. */
export function curpValido(curp: string): boolean {
  const limpo = limparCurp(curp);
  if (!REGEX_CURP.test(limpo)) return false;
  if (!CLAVES_CURP.has(limpo.slice(11, 13))) return false;
  const mes = Number(limpo.slice(6, 8));
  const dia = Number(limpo.slice(8, 10));
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  return Number(limpo.charAt(17)) === digitoVerificadorCurp(limpo.slice(0, 17));
}

function estadoParaCurp(estado: string | undefined, rng: Rng): DadosEstado {
  return estado === undefined ? sortearEstado(rng) : resolverEstado(estado);
}

/**
 * CURP fictícia com dígito verificador válido. Ex. "GARC800101HDFRRN04".
 * Usa nome, nascimento, sexo e estado quando fornecidos, para combinar com a pessoa.
 */
export const gerarCurp: Gerar<string, OpcoesCurp> = (rng, opcoes) => {
  const sexo = opcoes.sexo ?? (rng.chance(0.5) ? 'f' : 'm');
  const estado = estadoParaCurp(opcoes.estado, rng);
  const nome = opcoes.nome ?? gerarNome(rng, { sexo });
  const nascimento = opcoes.nascimento ?? gerarNascimento(rng, {});
  const ano = Number(nascimento.slice(0, 4));
  const { apellidoPaterno, apellidoMaterno, nomes } = partesDoNome(nome);
  const nomeCurp = nomeParaCurp(nomes);

  const base17 = [
    primeiraLetra(apellidoPaterno),
    primeiraVocalInterna(apellidoPaterno),
    primeiraLetra(apellidoMaterno),
    primeiraLetra(nomeCurp),
    dataCurp(nascimento),
    sexo === 'm' ? 'H' : 'M',
    estado.claveCurp,
    primeiraConsonanteInterna(apellidoPaterno),
    primeiraConsonanteInterna(apellidoMaterno),
    primeiraConsonanteInterna(nomeCurp),
    homoclave(rng, ano),
  ].join('');

  return `${base17}${digitoVerificadorCurp(base17)}`;
};
