import { gerarTabela } from './achatar.ts';
import type { Celula, OpcoesDe } from './achatar.ts';
import type { TipoGerador } from './geradores/index.ts';

export const SEPARADORES_CSV = [';', ','] as const;
export type SeparadorCsv = (typeof SEPARADORES_CSV)[number];

/**
 * Ponto e vírgula por padrão, porque no Excel em português a vírgula é o separador decimal
 * e um arquivo separado por vírgula costuma cair todo na primeira coluna.
 */
export const SEPARADOR_CSV_PADRAO: SeparadorCsv = ';';

/** Opções da saída CSV, além das opções normais do gerador. */
export interface OpcoesCsv {
  /** ";" (padrão) ou ",". */
  separador?: SeparadorCsv;
  /** Inclui a linha de cabeçalho com os nomes das colunas. Padrão true. */
  cabecalho?: boolean;
}

/** Um campo CSV, entre aspas quando precisa, como manda a RFC 4180. */
export function campoCsv(valor: Celula, separador: string): string {
  if (valor === null) return '';
  const texto = typeof valor === 'boolean' ? (valor ? 'true' : 'false') : String(valor);
  if (texto.includes(separador) || /["\r\n]/.test(texto) || texto !== texto.trim()) {
    return '"' + texto.replace(/"/g, '""') + '"';
  }
  return texto;
}

/**
 * Gera dados em CSV (RFC 4180), com cabeçalho e quebras de linha CRLF.
 * Objetos aninhados viram colunas, como endereco_cidade, e um valor ausente vira campo vazio.
 * Mesma seed, mesma saída.
 *
 *   csv('empresa', { quantidade: 10, seed: 42 })
 *   csv('pessoa', { quantidade: 10, separador: ',' })
 */
export function csv<K extends TipoGerador>(
  tipo: K,
  opcoes?: OpcoesDe<K> & OpcoesCsv & { quantidade?: number },
): string {
  const { separador = SEPARADOR_CSV_PADRAO, cabecalho = true, ...gerador } = (opcoes ?? {}) as OpcoesCsv & {
    quantidade?: number;
  };
  if (!(SEPARADORES_CSV as readonly string[]).includes(separador)) {
    throw new Error(`ficticio-br: separador "${String(separador)}" inválido. Use ";" ou ",".`);
  }
  const { colunas, linhas } = gerarTabela(tipo, gerador as OpcoesDe<K> & { quantidade?: number });
  // Com quantidade 0 não há colunas, então não há cabeçalho.
  const saida: string[] = [];
  if (cabecalho && colunas.length > 0) saida.push(colunas.map((c) => campoCsv(c, separador)).join(separador));
  for (const linha of linhas) saida.push(linha.map((v) => campoCsv(v, separador)).join(separador));
  return saida.map((l) => l + '\r\n').join('');
}
