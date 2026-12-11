import { gerarTabela, validarNome } from './achatar.ts';
import type { OpcoesDe } from './achatar.ts';
import { gerarEstrutura } from './estrutura.ts';
import type { Valor } from './estrutura.ts';
import type { TipoGerador } from './geradores/index.ts';
import { tabelaPadrao } from './sql.ts';

export const FORMATOS_PHP = ['array', 'plano', 'seeder'] as const;
export type FormatoPhp = (typeof FORMATOS_PHP)[number];

/** Linhas por insert no formato seeder. Com 13 colunas, são 6500 placeholders, bem abaixo dos 65535 do MySQL e do PDO. */
export const BLOCO_PADRAO_PHP = 500;

/** Opções da saída PHP, além das opções normais do gerador. */
export interface OpcoesPhp {
  /**
   * "array" (padrão) mantém o endereço aninhado. "plano" usa as mesmas colunas do SQL, como endereco_cidade.
   * "seeder" gera uma classe de seeder do Laravel, também com colunas planas.
   */
  formato?: FormatoPhp;
  /** Nome da tabela no formato seeder. Só letras, números e underscore. Padrão, o plural do tipo, como pessoas. */
  tabela?: string;
  /** Máximo de linhas em cada insert do formato seeder. Padrão 500. */
  bloco?: number;
}

const ABERTURA = '<?php\n\ndeclare(strict_types=1);\n\n';
const AVISO = '// Dados fictícios gerados pelo ficticio-br, só para testes.\n';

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

/** Nome da classe do seeder, como PessoasSeeder, a partir do nome da tabela. */
export function nomeDoSeeder(tabela: string): string {
  const base = tabela
    .split('_')
    .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
    .join('');
  if (!/^[A-Za-z]/.test(base)) {
    throw new Error(
      `ficticio-br: o nome da tabela "${tabela}" não vira um nome de classe válido. Comece com uma letra.`,
    );
  }
  return `${base}Seeder`;
}

/** Texto do array de linhas, com recuo para ficar dentro de um insert. */
function linhasPlanas(colunas: string[], linhas: Valor[][], nivel: number): string {
  const itens = linhas.map((linha) => {
    const registro: { [coluna: string]: Valor } = {};
    colunas.forEach((c, i) => (registro[c] = linha[i] ?? null));
    return registro;
  });
  return valorPhp(itens, nivel);
}

/**
 * Gera um arquivo PHP, sempre com declare(strict_types=1). Mesma seed, mesma saída.
 *
 * Formato "array" (padrão), um `return [ ... ];` com o endereço aninhado e complemento ausente como null.
 * É sempre uma lista, até com quantidade 1 ou sem quantidade, então o formato é sempre o mesmo.
 *
 * Formato "plano", o mesmo return, mas com as colunas do SQL (endereco_cidade), pronto para DB::table()->insert() ou PDO.
 *
 * Formato "seeder", uma classe de seeder do Laravel com colunas planas, em inserts de até 500 linhas.
 *
 *   php('pessoa', { quantidade: 10, seed: 42 })
 *   php('pessoa', { quantidade: 10, seed: 42, formato: 'seeder', tabela: 'clientes' })
 */
export function php<K extends TipoGerador>(
  tipo: K,
  opcoes?: OpcoesDe<K> & OpcoesPhp & { quantidade?: number },
): string {
  const { formato = 'array', tabela, bloco = BLOCO_PADRAO_PHP, ...gerador } = (opcoes ?? {}) as OpcoesPhp & {
    quantidade?: number;
  };
  if (!(FORMATOS_PHP as readonly string[]).includes(formato)) {
    throw new Error(`ficticio-br: formato PHP "${String(formato)}" desconhecido. Use ${FORMATOS_PHP.join(', ')}.`);
  }
  if (tabela !== undefined && formato !== 'seeder') {
    throw new Error('ficticio-br: a tabela só vale com o formato seeder.');
  }
  if (!Number.isInteger(bloco) || bloco < 1) {
    throw new Error('ficticio-br: o bloco precisa ser um inteiro maior que zero.');
  }
  const geradorOpcoes = gerador as OpcoesDe<K> & { quantidade?: number };

  if (formato === 'array') {
    const itens = gerarEstrutura(tipo, geradorOpcoes);
    return `${ABERTURA}${AVISO}return ${valorPhp(itens, 0)};\n`;
  }

  if (formato === 'plano') {
    const { colunas, linhas } = gerarTabela(tipo, geradorOpcoes);
    return `${ABERTURA}${AVISO}return ${linhasPlanas(colunas, linhas, 0)};\n`;
  }

  const nomeTabela = validarNome(tabela ?? tabelaPadrao(tipo), 'o nome da tabela');
  const classe = nomeDoSeeder(nomeTabela);
  const { colunas, linhas } = gerarTabela(tipo, geradorOpcoes);
  const inserts: string[] = [];
  for (let i = 0; i < linhas.length; i += bloco) {
    const parte = linhas.slice(i, i + bloco);
    inserts.push(`        DB::table(${stringPhp(nomeTabela)})->insert(${linhasPlanas(colunas, parte, 2)});\n`);
  }
  const corpo = inserts.length > 0 ? inserts.join('') : '        // Nenhuma linha gerada.\n';
  return (
    ABERTURA +
    'namespace Database\\Seeders;\n\n' +
    'use Illuminate\\Database\\Seeder;\n' +
    'use Illuminate\\Support\\Facades\\DB;\n\n' +
    AVISO +
    `final class ${classe} extends Seeder\n{\n    public function run(): void\n    {\n${corpo}    }\n}\n`
  );
}
