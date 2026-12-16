import type { Estado } from '../tipos.ts';

/**
 * Inscrição estadual fictícia por UF, com os dígitos verificadores calculados pelas regras
 * publicadas no roteiro de crítica do SINTEGRA (http://www.sintegra.gov.br/insc_est.html).
 * Tudo aqui trabalha só com dígitos, sem pontuação.
 */

type Digitos = readonly number[];

/** Soma dos dígitos vezes os pesos, da esquerda para a direita. */
function soma(d: Digitos, pesos: readonly number[]): number {
  let s = 0;
  d.forEach((v, i) => (s += v * (pesos[i] as number)));
  return s;
}

/** Pesos que descem de \`inicio\` até 2, da esquerda para a direita, para n dígitos. */
function descendo(n: number, inicio = n + 1): number[] {
  return Array.from({ length: n }, (_, i) => inicio - i);
}

/** Pesos que sobem a partir de 2, da direita para a esquerda, até \`max\` e voltam a 2. */
function subindo(n: number, max = 9): number[] {
  return Array.from({ length: n }, (_, i) => {
    const daDireita = n - 1 - i;
    return 2 + (daDireita % (max - 1));
  });
}

/** 11 menos o resto. Se der 10 ou 11, vira 0. */
function dvOnzeMenos(s: number): number {
  const dv = 11 - (s % 11);
  return dv >= 10 ? 0 : dv;
}

/** Resto 0 ou 1 dá 0, senão 11 menos o resto. */
function dvRestoBaixo(s: number): number {
  const r = s % 11;
  return r < 2 ? 0 : 11 - r;
}

interface Regra {
  /** Quantidade total de dígitos, com os verificadores. */
  tamanho: number;
  /** Monta a inscrição completa a partir dos dígitos sorteados da parte livre. */
  montar(rng: { digitos(q: number): number[]; sortear<T>(l: readonly T[]): T; inteiro(a: number, b: number): number }): number[];
  valido(d: Digitos): boolean;
}

const livre = (q: number) => (rng: { digitos(q: number): number[] }) => rng.digitos(q);

/** Regra comum: base com prefixo fixo, um dígito verificador no fim. */
function regraUmDv(
  prefixo: Digitos,
  tamanhoBase: number,
  calcular: (base: Digitos) => number,
  conferePrefixo: (d: Digitos) => boolean = (d) => prefixo.every((p, i) => d[i] === p),
): Regra {
  const tamanho = tamanhoBase + 1;
  return {
    tamanho,
    montar(rng) {
      const base = [...prefixo, ...livre(tamanhoBase - prefixo.length)(rng)];
      return [...base, calcular(base)];
    },
    valido(d) {
      return d.length === tamanho && conferePrefixo(d) && d[tamanhoBase] === calcular(d.slice(0, tamanhoBase));
    },
  };
}

const mod11Descendo = (base: Digitos) => dvOnzeMenos(soma(base, descendo(base.length)));
const mod11DescendoBaixo = (base: Digitos) => dvRestoBaixo(soma(base, descendo(base.length)));

// ---------------------------------------------------------------- AC
// 01 + 9 dígitos + 2 DV. Pesos do primeiro DV 4,3,2,9..2, do segundo 5,4,3,2,9..2.
function acDvs(d11: Digitos): [number, number] {
  const d1 = dvOnzeMenos(soma(d11, [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]));
  const d2 = dvOnzeMenos(soma([...d11, d1], [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]));
  return [d1, d2];
}

// ---------------------------------------------------------------- AL
// 24 + tipo (0 normal) + 5 dígitos + DV. DV = (soma * 10) mod 11, e 10 vira 0.
function alDv(base: Digitos): number {
  const dv = (soma(base, descendo(8)) * 10) % 11;
  return dv === 10 ? 0 : dv;
}

// ---------------------------------------------------------------- AP
// 03 + 6 dígitos + DV. p e d dependem da faixa.
function apDv(base: Digitos): number {
  const n = Number(base.join(''));
  const [p, dd] = n <= 3017000 ? [5, 0] : n <= 3019022 ? [9, 1] : [0, 0];
  const dv = 11 - ((p + soma(base, descendo(8))) % 11);
  if (dv === 10) return 0;
  if (dv === 11) return dd;
  return dv;
}

// ---------------------------------------------------------------- AM
function amDv(base: Digitos): number {
  const s = soma(base, descendo(8));
  if (s < 11) return 11 - s;
  return dvRestoBaixo(s);
}

// ---------------------------------------------------------------- BA
// 8 dígitos (6 + 2 DV) ou 9 dígitos (7 + 2 DV). Módulo 10 ou 11 conforme o dígito que indica o módulo.
// O segundo DV é calculado primeiro, e o primeiro DV usa o segundo.
function baModulo(d: Digitos): 10 | 11 {
  const indicador = d.length === 8 ? d[0] : d[1];
  return [0, 1, 2, 3, 4, 5, 8].includes(indicador as number) ? 10 : 11;
}

function baDv(base: Digitos, modulo: 10 | 11): number {
  const r = soma(base, descendo(base.length)) % modulo;
  if (modulo === 10) return r === 0 ? 0 : 10 - r;
  return r < 2 ? 0 : 11 - r;
}

function baDvs(base: Digitos, tamanho: number): [number, number] {
  const modulo = baModulo([...base, ...Array(tamanho - base.length).fill(0)]);
  const d2 = baDv(base, modulo);
  const d1 = baDv([...base, d2], modulo);
  return [d1, d2];
}

const regraBa: Regra = {
  tamanho: 8,
  montar(rng) {
    const base = [rng.sortear([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), ...rng.digitos(5)];
    return [...base, ...baDvs(base, 8)];
  },
  valido(d) {
    if (d.length !== 8 && d.length !== 9) return false;
    const base = d.slice(0, d.length - 2);
    const [d1, d2] = baDvs(base, d.length);
    return d[d.length - 2] === d1 && d[d.length - 1] === d2;
  },
};

// ---------------------------------------------------------------- DF
// 07 + 6 dígitos + 3 do estabelecimento (001 matriz) + 2 DV, como o CNPJ.
function dfDvs(d11: Digitos): [number, number] {
  const d1 = dvOnzeMenos(soma(d11, subindo(11)));
  const d2 = dvOnzeMenos(soma([...d11, d1], subindo(12)));
  return [d1, d2];
}

// ---------------------------------------------------------------- MG
// 3 do município + 6 da inscrição + 2 de ordem + 2 DV.
function mgD1(d11: Digitos): number {
  const comZero = [...d11.slice(0, 3), 0, ...d11.slice(3)];
  let s = 0;
  comZero.forEach((v, i) => {
    const produto = v * (i % 2 === 0 ? 1 : 2);
    s += Math.floor(produto / 10) + (produto % 10);
  });
  return (Math.ceil(s / 10) * 10 - s) % 10;
}

function mgD2(d12: Digitos): number {
  const pesos = Array.from({ length: 12 }, (_, i) => {
    const daDireita = 11 - i;
    return 2 + (daDireita % 10);
  });
  return dvRestoBaixo(soma(d12, pesos));
}

// ---------------------------------------------------------------- PE (eFisco, 9 dígitos)
function peDvs(base: Digitos): [number, number] {
  const d1 = dvRestoBaixo(soma(base, descendo(7)));
  const d2 = dvRestoBaixo(soma([...base, d1], descendo(8)));
  return [d1, d2];
}

// ---------------------------------------------------------------- PR
// 8 dígitos + 2 DV. Pesos de 2 a 7 que se repetem.
function prDvs(base: Digitos): [number, number] {
  const ciclo = (n: number) => Array.from({ length: n }, (_, i) => 2 + ((n - 1 - i) % 6));
  const d1 = dvRestoBaixo(soma(base, ciclo(8)));
  const d2 = dvRestoBaixo(soma([...base, d1], ciclo(9)));
  return [d1, d2];
}

// ---------------------------------------------------------------- RJ
function rjDv(base: Digitos): number {
  return dvRestoBaixo(soma(base, [2, 7, 6, 5, 4, 3, 2]));
}

// ---------------------------------------------------------------- RN
// 9 ou 10 dígitos, sempre começa com 20. DV = (soma * 10) mod 11, e 10 vira 0.
function rnDv(base: Digitos): number {
  const dv = (soma(base, descendo(base.length)) * 10) % 11;
  return dv === 10 ? 0 : dv;
}

// Aceita 9 dígitos (20 + 6 + DV) e 10 dígitos (20 + 7 + DV).
const regraRn9 = regraUmDv([2, 0], 8, rnDv);
const regraRn10 = regraUmDv([2, 0], 9, rnDv);
const regraRn: Regra = {
  tamanho: 9,
  montar: (rng) => regraRn9.montar(rng),
  valido: (d) => regraRn9.valido(d) || regraRn10.valido(d),
};

// ---------------------------------------------------------------- RO (a partir de 2000, 14 dígitos)
function roDv(base: Digitos): number {
  const dv = 11 - (soma(base, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) % 11);
  return dv > 9 ? dv - 10 : dv;
}

// ---------------------------------------------------------------- RR
// 24 + 6 dígitos + DV. DV = soma (posição a partir de 1 vezes dígito) mod 9.
function rrDv(base: Digitos): number {
  let s = 0;
  base.forEach((v, i) => (s += (i + 1) * v));
  return s % 9;
}

// ---------------------------------------------------------------- SP
// 12 dígitos, DV nas posições 9 e 12. Cada DV é o último algarismo do resto por 11.
function spD1(d8: Digitos): number {
  return soma(d8, [1, 3, 4, 5, 6, 7, 8, 10]) % 11 % 10;
}
function spD2(d11: Digitos): number {
  return soma(d11, [3, 2, 10, 9, 8, 7, 6, 5, 4, 3, 2]) % 11 % 10;
}

// ---------------------------------------------------------------- TO
// 29 + tipo (02 indústria e comércio) + 6 dígitos + DV. O tipo não entra no cálculo.
function toDv(d10: Digitos): number {
  const usados = [d10[0], d10[1], ...d10.slice(4)] as number[];
  return dvRestoBaixo(soma(usados, descendo(8)));
}

function regraDoisDvs(
  tamanho: number,
  montarBase: (rng: Parameters<Regra['montar']>[0]) => number[],
  dvs: (base: Digitos) => [number, number],
  confere: (d: Digitos) => boolean = () => true,
): Regra {
  return {
    tamanho,
    montar(rng) {
      const base = montarBase(rng);
      return [...base, ...dvs(base)];
    },
    valido(d) {
      if (d.length !== tamanho || !confere(d)) return false;
      const [a, b] = dvs(d.slice(0, tamanho - 2));
      return d[tamanho - 2] === a && d[tamanho - 1] === b;
    },
  };
}

const REGRAS: Record<Estado, Regra> = {
  AC: regraDoisDvs(13, (rng) => [0, 1, ...rng.digitos(9)], acDvs, (d) => d[0] === 0 && d[1] === 1),
  AL: regraUmDv([2, 4, 0], 8, alDv, (d) => d[0] === 2 && d[1] === 4),
  AP: regraUmDv([0, 3], 8, apDv, (d) => d[0] === 0 && d[1] === 3),
  AM: regraUmDv([], 8, amDv),
  BA: regraBa,
  CE: regraUmDv([], 8, mod11Descendo),
  DF: regraDoisDvs(13, (rng) => [0, 7, ...rng.digitos(6), 0, 0, 1], dfDvs, (d) => d[0] === 0 && d[1] === 7),
  ES: regraUmDv([], 8, mod11DescendoBaixo),
  GO: {
    ...regraUmDv([1, 0], 8, mod11DescendoBaixo, (d) => {
      const ab = (d[0] as number) * 10 + (d[1] as number);
      return ab === 10 || ab === 11 || (ab >= 20 && ab <= 29);
    }),
  },
  MA: regraUmDv([1, 2], 8, mod11DescendoBaixo),
  MT: regraUmDv([], 10, mod11DescendoBaixo),
  MS: regraUmDv([2, 8], 8, mod11DescendoBaixo, (d) => (d[0] === 2 && d[1] === 8) || (d[0] === 5 && d[1] === 0)),
  MG: regraDoisDvs(13, (rng) => rng.digitos(11), (b) => {
    const d1 = mgD1(b);
    return [d1, mgD2([...b, d1])];
  }),
  PA: regraUmDv([1, 5], 8, mod11DescendoBaixo, (d) => (d[0] === 1 && d[1] === 5) || (d[0] === 7 && [5, 6, 7, 8, 9].includes(d[1] as number))),
  PB: regraUmDv([], 8, mod11Descendo),
  PR: regraDoisDvs(10, (rng) => rng.digitos(8), prDvs),
  PE: regraDoisDvs(9, (rng) => rng.digitos(7), peDvs),
  PI: regraUmDv([], 8, mod11Descendo),
  RJ: regraUmDv([], 7, rjDv),
  RN: regraRn,
  // Pesos 2, 9, 8, 7, 6, 5, 4, 3, 2. O primeiro é 2, não 10.
  RS: regraUmDv([], 9, (base) => dvOnzeMenos(soma(base, [2, 9, 8, 7, 6, 5, 4, 3, 2]))),
  RO: regraUmDv([], 13, roDv),
  RR: regraUmDv([2, 4], 8, rrDv),
  SC: regraUmDv([], 8, mod11DescendoBaixo),
  // Posições 1 a 8, DV, 2 dígitos, DV.
  SP: {
    tamanho: 12,
    montar(rng) {
      const d8 = rng.digitos(8);
      const d1 = spD1(d8);
      const d11 = [...d8, d1, ...rng.digitos(2)];
      return [...d11, spD2(d11)];
    },
    valido(d) {
      if (d.length !== 12) return false;
      return d[8] === spD1(d.slice(0, 8)) && d[11] === spD2(d.slice(0, 11));
    },
  },
  SE: regraUmDv([], 8, mod11Descendo),
  TO: regraUmDv([2, 9, 0, 2], 10, toDv, (d) => d[0] === 2 && d[1] === 9),
};

/** UFs em que o dígito verificador da inscrição estadual é conferido. Hoje são todas as 27. */
export const UFS_COM_IE_VALIDADA: readonly Estado[] = Object.keys(REGRAS) as Estado[];

type RngIe = Parameters<Regra['montar']>[0];

/** Inscrição estadual fictícia da UF, só com dígitos, com dígitos verificadores válidos. */
export function gerarInscricaoEstadual(rng: RngIe, uf: Estado): string {
  return REGRAS[uf].montar(rng).join('');
}

/**
 * Confere o formato e os dígitos verificadores de uma inscrição estadual da UF, com ou sem pontuação.
 * "ISENTO" não é aceito.
 */
export function inscricaoEstadualValida(ie: string, uf: Estado): boolean {
  const regra = REGRAS[uf];
  if (!regra || typeof ie !== 'string') return false;
  const limpo = ie.replace(/[.\-/\s]/g, '');
  if (!/^\d+$/.test(limpo)) return false;
  return regra.valido([...limpo].map(Number));
}
