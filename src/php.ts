import { gerarEstrutura } from './estrutura.ts';
import type { Valor } from './estrutura.ts';
import type { OpcoesDe } from './achatar.ts';
import type { TipoGerador } from './geradores/index.ts';

/** Uma string PHP entre aspas simples. Dentro delas só a aspa simples e a barra invertida precisam de escape. */
export function stringPhp(texto: string): string {
  return `'${texto.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function valorPhp(valor: Valor, nivel: number): string {
  if (valor === null) return 'null';
  if (typeof valor === 'string') return stringPhp(valor);
  if (typeof valor === 'boolean') return valor ? 'true' : 'false';
  if (typeof valor === 'number') {
    if (!Number.isFinite(valor)) throw new Error('ficticio-br: número inválido para PHP');
    return String(valor);
  }
  const recuo = '    '.repeat(nivel + 1);
  const fecha = '    '.repeat(nivel);
  if (Array.isArray(valor)) {
    if (valor.length === 0) return '[]';
    return `[\n${valor.map((v) => `${recuo}${valorPhp(v, nivel + 1)},\n`).join('')}${fecha}]`;
  }
  const pares = Object.entries(valor);
  if (pares.length === 0) return '[]';
  return `[\n${pares.map(([k, v]) => `${recuo}${stringPhp(k)} => ${valorPhp(v, nivel + 1)},\n`).join('')}${fecha}]`;
}

/**
 * Gera um arquivo PHP com `return [ ... ];`, pronto para um seeder ou uma fixture.
 * O resultado é sempre uma lista, até com quantidade 1 ou sem quantidade, então o formato é sempre o mesmo.
 * O endereço continua aninhado, como array associativo, e um complemento ausente vira null.
 * Mesma seed, mesma saída.
 *
 *   php('pessoa', { quantidade: 10, seed: 42 })
 */
export function php<K extends TipoGerador>(
  tipo: K,
  opcoes?: OpcoesDe<K> & { quantidade?: number },
): string {
  const itens = gerarEstrutura(tipo, opcoes);
  return `<?php\n\n// Dados fictícios gerados pelo ficticio-br, só para testes.\nreturn ${valorPhp(itens, 0)};\n`;
}
