import { gerarTabela, validarNome } from './achatar.ts';
import type { Celula, OpcoesDe } from './achatar.ts';
import type { TipoGerador } from './geradores/index.ts';

export const DIALETOS = ['postgres', 'mysql', 'sqlserver', 'sqlite'] as const;
export type Dialeto = (typeof DIALETOS)[number];

/** Opções da saída SQL, além das opções normais do gerador. */
export interface OpcoesSql {
  /** Nome da tabela. Só letras, números e underscore. Padrão, o plural do tipo, como pessoas. */
  tabela?: string;
  /** Padrão "postgres". */
  dialeto?: Dialeto;
}

/** Nome padrão da tabela, para quem não passa tabela. */
const TABELA_PADRAO: Record<TipoGerador, string> = {
  nome: 'nomes',
  cpf: 'cpfs',
  cnpj: 'cnpjs',
  documento: 'documentos',
  telefone: 'telefones',
  celular: 'celulares',
  cep: 'ceps',
  codigoPostal: 'codigos_postais',
  endereco: 'enderecos',
  email: 'emails',
  nascimento: 'nascimentos',
  pessoa: 'pessoas',
  empresa: 'empresas',
};

export function tabelaPadrao(tipo: TipoGerador): string {
  return TABELA_PADRAO[tipo];
}

function identificador(nome: string, dialeto: Dialeto): string {
  switch (dialeto) {
    case 'mysql':
      return `\`${nome}\``;
    case 'sqlserver':
      return `[${nome}]`;
    default:
      return `"${nome}"`;
  }
}

/** Um valor como literal SQL. Fica fora do index, mas é exportado para os testes. */
export function literalSql(valor: Celula, dialeto: Dialeto): string {
  if (valor === null) return 'NULL';
  if (typeof valor === 'number') {
    if (!Number.isFinite(valor)) throw new Error('ficticio-br: número inválido para SQL');
    return String(valor);
  }
  if (typeof valor === 'boolean') {
    // SQL Server não tem true e false, e o SQLite antigo também não.
    if (dialeto === 'sqlserver' || dialeto === 'sqlite') return valor ? '1' : '0';
    return valor ? 'TRUE' : 'FALSE';
  }
  // Aspa simples dobrada. No MySQL a barra invertida também é escape, então ela é dobrada.
  let texto = valor.replace(/'/g, "''");
  if (dialeto === 'mysql') texto = texto.replace(/\\/g, '\\\\');
  return `'${texto}'`;
}

/**
 * Gera comandos INSERT, um por linha. Objetos aninhados viram colunas, como endereco_cidade.
 * Mesma seed, mesma saída.
 *
 *   sql('pessoa', { quantidade: 10, seed: 42, tabela: 'clientes', dialeto: 'mysql' })
 */
export function sql<K extends TipoGerador>(
  tipo: K,
  opcoes?: OpcoesDe<K> & OpcoesSql & { quantidade?: number },
): string {
  const { tabela, dialeto = 'postgres', ...gerador } = (opcoes ?? {}) as OpcoesSql & {
    quantidade?: number;
  };
  if (!(DIALETOS as readonly string[]).includes(dialeto)) {
    throw new Error(`ficticio-br: dialeto "${String(dialeto)}" desconhecido. Use ${DIALETOS.join(', ')}.`);
  }
  const nomeTabela = validarNome(tabela ?? tabelaPadrao(tipo), 'o nome da tabela');

  const { colunas, linhas } = gerarTabela(tipo, gerador as OpcoesDe<K> & { quantidade?: number });
  const cabecalho = `INSERT INTO ${identificador(nomeTabela, dialeto)} (${colunas
    .map((c) => identificador(c, dialeto))
    .join(', ')}) VALUES`;
  return linhas
    .map((linha) => `${cabecalho} (${linha.map((v) => literalSql(v, dialeto)).join(', ')});\n`)
    .join('');
}
