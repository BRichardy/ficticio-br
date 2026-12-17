import type { Rng } from '../../../aleatorio.ts';
import { gerarNascimento } from '../../../geradores/nascimento.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesDocumentoGerador, Sexo } from '../../../tipos.ts';
import { dataCurp, nomeParaCurp, partesDoNome, primeiraLetra, primeiraVocalInterna } from './curp.ts';
import { gerarNome } from './nome.ts';

export type OpcoesRfc = OpcoesDocumentoGerador & {
  /** Nome completo. Se faltar, gera um. */
  nome?: string;
  /** AAAA-MM-DD. Se faltar, gera uma data. */
  nascimento?: string;
  /** "f" ou "m". Se faltar, sorteia. */
  sexo?: Sexo;
  /** Quando true, gera um RFC de pessoa moral (12 caracteres). */
  moral?: boolean;
};

/** Alfabeto do RFC. A Ñ é tratada como "&", que fica entre N e O. */
export const DICCIONARIO_RFC = '0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ';

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function valorRfc(caractere: string): number {
  return DICCIONARIO_RFC.indexOf(caractere.toUpperCase().replace(/Ñ/g, '&'));
}

/**
 * Dígito verificador do RFC: módulo 11 com pesos decrescentes a partir do
 * tamanho da base + 1. 11 vira "0" e 10 vira "A".
 */
export function digitoVerificadorRfc(base: string): string {
  const limpa = base.toUpperCase().replace(/Ñ/g, '&');
  const pesoInicial = limpa.length + 1;
  let soma = 0;
  for (let i = 0; i < limpa.length; i++) {
    const caractere = limpa[i] as string;
    const valor = valorRfc(caractere);
    if (valor < 0) throw new Error(`ficticio-br: caractere inválido "${caractere}" no RFC.`);
    soma += valor * (pesoInicial - i);
  }
  const digito = 11 - (soma % 11);
  if (digito === 11) return '0';
  if (digito === 10) return 'A';
  return String(digito);
}

const REGEX_RFC = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9Ñ]{3}$/;

/** Confere formato e dígito verificador de um RFC de pessoa física ou moral. */
export function rfcValido(rfc: string): boolean {
  const limpo = rfc.replace(/[\s-]/g, '').toUpperCase();
  if (!REGEX_RFC.test(limpo)) return false;
  return limpo.charAt(limpo.length - 1) === digitoVerificadorRfc(limpo.slice(0, -1));
}

function homoclave(rng: Rng): string {
  return `${rng.sortear(LETRAS)}${rng.inteiro(0, 9)}`;
}

function basePessoaFisica(rng: Rng, opcoes: OpcoesRfc): string {
  const sexo = opcoes.sexo ?? (rng.chance(0.5) ? 'f' : 'm');
  const nome = opcoes.nome ?? gerarNome(rng, { sexo });
  const nascimento = opcoes.nascimento ?? gerarNascimento(rng, {});
  const { apellidoPaterno, apellidoMaterno, nomes } = partesDoNome(nome);
  const nomeRfc = nomeParaCurp(nomes);
  return (
    primeiraLetra(apellidoPaterno) +
    primeiraVocalInterna(apellidoPaterno) +
    primeiraLetra(apellidoMaterno) +
    primeiraLetra(nomeRfc) +
    dataCurp(nascimento) +
    homoclave(rng)
  );
}

function basePessoaMoral(rng: Rng, opcoes: OpcoesRfc): string {
  const nascimento = opcoes.nascimento ?? gerarNascimento(rng, {});
  const iniciais = `${rng.sortear(LETRAS)}${rng.sortear(LETRAS)}${rng.sortear(LETRAS)}`;
  return `${iniciais}${dataCurp(nascimento)}${homoclave(rng)}`;
}

/**
 * RFC fictício com dígito verificador válido.
 * Pessoa física: 13 caracteres, como "GODE561231GR8".
 * Pessoa moral: 12 caracteres, como "ABC010101AB9".
 */
export const gerarRfc: Gerar<string, OpcoesRfc> = (rng, opcoes) => {
  const base = opcoes.moral === true ? basePessoaMoral(rng, opcoes) : basePessoaFisica(rng, opcoes);
  return `${base}${digitoVerificadorRfc(base)}`;
};

/** RFC de pessoa moral. Atalho para `gerarRfc` com `moral: true`. */
export const gerarRfcMoral: Gerar<string, OpcoesRfc> = (rng, opcoes) =>
  gerarRfc(rng, { ...opcoes, moral: true });
