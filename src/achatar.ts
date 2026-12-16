import { geradores } from './geradores/index.ts';
import type { TipoGerador } from './geradores/index.ts';
import { rodar } from './nucleo.ts';
import type { Gerar } from './nucleo.ts';
import type { OpcoesBase } from './tipos.ts';

/** Opções de cada tipo, tiradas do próprio gerador. */
export type OpcoesDe<K extends TipoGerador> =
  (typeof geradores)[K] extends Gerar<unknown, infer O> ? O : never;

/** Valor de uma célula, já sem objetos aninhados. null vira NULL no SQL e campo vazio no CSV. */
export type Celula = string | number | boolean | null;

export interface Tabela {
  colunas: string[];
  linhas: Celula[][];
}

/** Só letras, números e underscore. Vale para tabela e colunas, para nunca gerar SQL ou cabeçalho quebrado. */
const NOME_VALIDO = /^[A-Za-z0-9_]+$/;

export function validarNome(nome: string, rotulo: string): string {
  if (typeof nome !== 'string' || !NOME_VALIDO.test(nome)) {
    throw new Error(
      `ficticio-br: ${rotulo} "${String(nome)}" é inválido. Use só letras, números e underscore.`,
    );
  }
  return nome;
}

/** codigoPostal vira codigo_postal. Os outros tipos já são uma palavra só. */
function paraSnake(nome: string): string {
  return nome.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
}

/** Nome da coluna de um tipo simples, como cpf ou nome. */
export function colunaDoTipo(tipo: string): string {
  return paraSnake(tipo);
}

/**
 * Achata um objeto em pares coluna e valor. Objetos aninhados viram prefixo_chave,
 * por exemplo endereco.cidade vira endereco_cidade.
 */
function achatarObjeto(obj: Record<string, unknown>, prefixo: string, saida: Map<string, Celula>): void {
  for (const [chave, valor] of Object.entries(obj)) {
    const coluna = prefixo + chave;
    if (valor === undefined || valor === null) {
      saida.set(coluna, null);
    } else if (Array.isArray(valor)) {
      saida.set(coluna, JSON.stringify(valor));
    } else if (typeof valor === 'object') {
      achatarObjeto(valor as Record<string, unknown>, coluna + '_', saida);
    } else if (typeof valor === 'number' || typeof valor === 'boolean') {
      saida.set(coluna, valor);
    } else {
      saida.set(coluna, String(valor));
    }
  }
}

/**
 * Colunas que existem no tipo mas somem do objeto quando não têm valor.
 * Sem isto, a coluna sumiria da tabela quando nenhuma linha sorteada tivesse complemento.
 * [coluna, depois de qual coluna entra]
 */
const COLUNAS_OPCIONAIS: Partial<Record<TipoGerador, [string, string][]>> = {
  endereco: [['complemento', 'numero']],
  pessoa: [['endereco_complemento', 'endereco_numero']],
  empresa: [['endereco_complemento', 'endereco_numero']],
};

/** Gera os dados do tipo e devolve uma tabela achatada, com colunas e linhas. */
export function gerarTabela<K extends TipoGerador>(
  tipo: K,
  opcoes: (OpcoesDe<K> & { quantidade?: number }) | undefined,
): Tabela {
  const gerar = geradores[tipo] as Gerar<unknown, OpcoesBase>;
  const { quantidade = 1, ...resto } = (opcoes ?? {}) as OpcoesBase & { quantidade?: number };
  const valores = rodar(gerar, { ...resto, quantidade }) as unknown[];

  const coluna = colunaDoTipo(tipo);
  const mapas: Map<string, Celula>[] = valores.map((v) => {
    const mapa = new Map<string, Celula>();
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      achatarObjeto(v as Record<string, unknown>, '', mapa);
    } else {
      achatarObjeto({ [coluna]: v }, '', mapa);
    }
    return mapa;
  });

  // Colunas na ordem em que aparecem pela primeira vez.
  const colunas: string[] = [];
  for (const mapa of mapas) {
    for (const nome of mapa.keys()) if (!colunas.includes(nome)) colunas.push(nome);
  }
  for (const [opcional, depoisDe] of COLUNAS_OPCIONAIS[tipo] ?? []) {
    // Sempre no mesmo lugar, com ou sem valor nas linhas sorteadas.
    if (!colunas.includes(depoisDe)) continue;
    if (colunas.includes(opcional)) colunas.splice(colunas.indexOf(opcional), 1);
    colunas.splice(colunas.indexOf(depoisDe) + 1, 0, opcional);
  }
  // Com quantidade 0 não há linhas para mostrar as colunas, então a tabela sai vazia.

  colunas.forEach((nome) => validarNome(nome, 'a coluna'));
  const linhas = mapas.map((mapa) => colunas.map((nome) => mapa.get(nome) ?? null));
  return { colunas, linhas };
}
