import { geradores } from './geradores/index.ts';
import type { TipoGerador } from './geradores/index.ts';
import { rodar } from './nucleo.ts';
import type { Gerar } from './nucleo.ts';
import type { OpcoesDe } from './achatar.ts';
import type { OpcoesBase } from './tipos.ts';

/** Um valor gerado, sem undefined. Objetos aninhados continuam aninhados, como o endereço da pessoa. */
export type Valor = string | number | boolean | null | Valor[] | { [chave: string]: Valor };

export type Registro = { [chave: string]: Valor };

/**
 * Campos que existem no tipo mas somem do objeto quando não têm valor.
 * Aqui eles voltam como null, na mesma posição de sempre, para a estrutura ser igual em todas as linhas.
 * É a versão aninhada de COLUNAS_OPCIONAIS em achatar.ts.
 */
const CAMPOS_OPCIONAIS: Partial<Record<TipoGerador, { caminho: string[]; campo: string; depoisDe: string }[]>> = {
  endereco: [{ caminho: [], campo: 'complemento', depoisDe: 'numero' }],
  pessoa: [{ caminho: ['endereco'], campo: 'complemento', depoisDe: 'numero' }],
  empresa: [{ caminho: ['endereco'], campo: 'complemento', depoisDe: 'numero' }],
};

function normalizarValor(valor: unknown): Valor {
  if (valor === undefined || valor === null) return null;
  if (Array.isArray(valor)) return valor.map(normalizarValor);
  if (typeof valor === 'object') {
    const saida: Registro = {};
    for (const [chave, v] of Object.entries(valor as Record<string, unknown>)) saida[chave] = normalizarValor(v);
    return saida;
  }
  if (typeof valor === 'number' || typeof valor === 'boolean') return valor;
  return String(valor);
}

/** Põe o campo opcional no lugar, com null quando não existe. Devolve um objeto novo. */
function garantirCampo(obj: Registro, campo: string, depoisDe: string): Registro {
  const saida: Registro = {};
  const valorCampo = obj[campo] ?? null;
  let incluido = false;
  for (const [chave, valor] of Object.entries(obj)) {
    if (chave === campo) continue;
    saida[chave] = valor;
    if (chave === depoisDe) {
      saida[campo] = valorCampo;
      incluido = true;
    }
  }
  if (!incluido) saida[campo] = valorCampo;
  return saida;
}

function aplicarOpcional(raiz: Registro, caminho: string[], campo: string, depoisDe: string): Registro {
  if (caminho.length === 0) return garantirCampo(raiz, campo, depoisDe);
  const [primeiro, ...resto] = caminho as [string, ...string[]];
  const filho = raiz[primeiro];
  if (typeof filho !== 'object' || filho === null || Array.isArray(filho)) return raiz;
  return { ...raiz, [primeiro]: aplicarOpcional(filho, resto, campo, depoisDe) };
}

/**
 * Gera os dados do tipo e devolve sempre uma lista, mesmo com quantidade 1 ou sem quantidade.
 * Objetos aninhados são mantidos, e os campos opcionais, como complemento, voltam como null.
 * É a base das saídas em PHP e C#.
 */
export function gerarEstrutura<K extends TipoGerador>(
  tipo: K,
  opcoes: (OpcoesDe<K> & { quantidade?: number }) | undefined,
): Valor[] {
  const gerar = geradores[tipo] as Gerar<unknown, OpcoesBase>;
  const { quantidade = 1, ...resto } = (opcoes ?? {}) as OpcoesBase & { quantidade?: number };
  const valores = rodar(gerar, { ...resto, quantidade }) as unknown[];
  return valores.map((bruto) => {
    let valor = normalizarValor(bruto);
    if (typeof valor === 'object' && valor !== null && !Array.isArray(valor)) {
      for (const { caminho, campo, depoisDe } of CAMPOS_OPCIONAIS[tipo] ?? []) {
        valor = aplicarOpcional(valor as Registro, caminho, campo, depoisDe);
      }
    }
    return valor;
  });
}
