import { parseArgs } from 'node:util';
import { csv } from './csv.ts';
import type { SeparadorCsv } from './csv.ts';
import { geradores, TIPOS_GERADOR } from './geradores/index.ts';
import type { TipoGerador } from './geradores/index.ts';
import { rodar } from './nucleo.ts';
import { BLOCO_PADRAO_PHP, FORMATOS_PHP, php } from './php.ts';
import type { FormatoPhp } from './php.ts';
import { DIALETOS, sql } from './sql.ts';
import type { Dialeto } from './sql.ts';
import { listarPaises, obterPais, PAIS_PADRAO } from './paises/index.ts';
import type { Gerar } from './nucleo.ts';
import type { OpcoesBase } from './tipos.ts';

export function ajuda(): string {
  const paises = listarPaises().map((p) => p.codigo + ' (' + p.nome + ')').join(', ');
  return [
    'ficticio-br gera dados fictícios para testes e demos. Começou pelo Brasil.',
    '',
    'Uso',
    '  ficticio-br <tipo> [opções]',
    '',
    'Tipos',
    '  ' + TIPOS_GERADOR.join(', '),
    '',
    'Opções',
    '  -n, --quantidade <n>   quantos gerar (padrão 1)',
    '  -s, --seed <valor>     mesma seed, mesma saída',
    '  -p, --pais <código>    país com 2 letras (padrão BR). Disponíveis ' + paises,
    '  -e, --estado <UF>      limita a um estado, por exemplo BA',
    '  -c, --cidade <nome>    limita a uma cidade do estado',
    '      --sexo <f|m>       para nome e pessoa',
    '      --tipo <valor>     fixo ou celular em telefone, cpf ou cnpj em documento',
    '      --porte <valor>    MEI, ME, EPP ou DEMAIS, para empresa',
    '      --socios [n]       inclui os sócios da empresa, n sócios (sem n, de 1 a 3)',
    '      --sem-formato      sem pontos, traços e parênteses',
    '      --alfanumerico     CNPJ com letras, para cnpj, empresa e documento --tipo cnpj',
    '  -j, --json             sempre imprime JSON',
    '      --csv              imprime CSV, com cabeçalho e as mesmas colunas do --sql',
    '      --separador <s>    ";" (padrão) ou "," (ou os nomes ponto-e-virgula e virgula), para o --csv',
    '      --sql              imprime comandos INSERT, um por linha gerada',
    '      --php              imprime um arquivo PHP com return [ ... ], para seeders e fixtures',
    '      --php-formato <f>  array (padrão, endereço aninhado), plano (colunas do SQL) ou seeder (classe do Laravel), para o --php',
    '      --bloco <n>        linhas por insert no seeder (padrão ' + BLOCO_PADRAO_PHP + '), para o --php-formato seeder',
    '      --tabela <nome>    nome da tabela no --sql e no seeder (padrão, o plural do tipo, como pessoas)',
    '      --dialeto <nome>   postgres, mysql, sqlserver ou sqlite (padrão postgres), para o --sql',
    '  -o, --saida <arquivo>  grava no arquivo em vez de imprimir na tela',
    '  -h, --ajuda            mostra esta ajuda',
    '',
    'Exemplos',
    '  ficticio-br cpf',
    '  ficticio-br pessoa --quantidade 3 --seed 42',
    '  ficticio-br endereco --estado BA --cidade Salvador',
    '  ficticio-br empresa --quantidade 3 --seed 42 --socios',
    '  ficticio-br pessoa --quantidade 10 --seed 42 --sql --tabela clientes --dialeto mysql',
    '  ficticio-br empresa --quantidade 100 --seed 42 --csv --saida empresas.csv',
    '  ficticio-br pessoa --quantidade 10 --seed 42 --csv --separador virgula',
    '  ficticio-br pessoa --quantidade 10 --seed 42 --php > pessoas.php',
    '  ficticio-br pessoa --quantidade 10 --seed 42 --php --php-formato seeder --tabela clientes > ClientesSeeder.php',
    '',
    'Os dados são fictícios e servem só para testes.',
    '',
  ].join('\n');
}

/** Geradores que só existem no Brasil. */
const SO_BRASIL: readonly string[] = ['cpf', 'cnpj', 'cep', 'empresa'];

export interface ResultadoCli {
  texto: string;
  /** Arquivo pedido em --saida, se houver. */
  saida?: string;
}

/** Roda o comando e devolve o texto a imprimir. Lança Error em caso de uso errado. */
export function executar(argv: string[]): string {
  return executarComSaida(argv).texto;
}

/** Como executar, mas também diz se a saída deve ir para um arquivo. Usado pelo bin. */
export function executarComSaida(argv: string[]): ResultadoCli {
  // --socios aceita um número opcional. Como parseArgs não tem valor opcional, "--socios 3" chega como argumento solto.
  let sociosSolto: string | undefined;
  const args = [...argv];
  const iSocios = args.indexOf('--socios');
  if (iSocios !== -1 && /^\d+$/.test(args[iSocios + 1] ?? '')) {
    sociosSolto = args[iSocios + 1];
    args.splice(iSocios + 1, 1);
  }

  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      quantidade: { type: 'string', short: 'n' },
      seed: { type: 'string', short: 's' },
      pais: { type: 'string', short: 'p' },
      estado: { type: 'string', short: 'e' },
      cidade: { type: 'string', short: 'c' },
      sexo: { type: 'string' },
      tipo: { type: 'string' },
      porte: { type: 'string' },
      socios: { type: 'boolean' },
      'sem-formato': { type: 'boolean' },
      alfanumerico: { type: 'boolean' },
      json: { type: 'boolean', short: 'j' },
      csv: { type: 'boolean' },
      separador: { type: 'string' },
      sql: { type: 'boolean' },
      php: { type: 'boolean' },
      'php-formato': { type: 'string' },
      bloco: { type: 'string' },
      tabela: { type: 'string' },
      dialeto: { type: 'string' },
      saida: { type: 'string', short: 'o' },
      ajuda: { type: 'boolean', short: 'h' },
    },
  });

  const tipo = positionals[0];
  if (values.ajuda || tipo === undefined) return { texto: ajuda() };
  if (positionals.length > 1) {
    throw new Error('argumento inesperado "' + positionals[1] + '".');
  }
  if (!TIPOS_GERADOR.includes(tipo as TipoGerador)) {
    throw new Error('tipo desconhecido "' + tipo + '". Tipos disponíveis: ' + TIPOS_GERADOR.join(', ') + '.');
  }
  if (values.saida !== undefined && values.saida.trim() === '') throw new Error('--saida precisa de um nome de arquivo.');

  const opcoes: Record<string, unknown> = {};
  if (values.seed !== undefined) opcoes.seed = values.seed;
  if (values.estado !== undefined) opcoes.estado = values.estado;
  if (values.cidade !== undefined) opcoes.cidade = values.cidade;
  if (values.sexo !== undefined) {
    if (values.sexo !== 'f' && values.sexo !== 'm') throw new Error('--sexo aceita "f" ou "m".');
    opcoes.sexo = values.sexo;
  }
  if (values.tipo !== undefined) {
    if (tipo === 'telefone' && values.tipo !== 'fixo' && values.tipo !== 'celular') {
      throw new Error('--tipo aceita "fixo" ou "celular" em telefone.');
    }
    opcoes.tipo = values.tipo;
  }
  if (values.porte !== undefined) {
    if (tipo !== 'empresa') throw new Error('--porte só vale para empresa.');
    const porte = values.porte.toUpperCase();
    if (!['MEI', 'ME', 'EPP', 'DEMAIS'].includes(porte)) throw new Error('--porte aceita MEI, ME, EPP ou DEMAIS.');
    opcoes.porte = porte;
  }
  if (values.socios) {
    if (tipo !== 'empresa') throw new Error('--socios só vale para empresa.');
    if (sociosSolto === undefined) opcoes.socios = true;
    else opcoes.socios = Number(sociosSolto);
  } else if (sociosSolto !== undefined) {
    throw new Error('--socios só vale para empresa.');
  }
  if (values.pais !== undefined) {
    const pais = obterPais(values.pais); // dá erro claro se não existir
    if (SO_BRASIL.includes(tipo) && pais.codigo !== PAIS_PADRAO) {
      throw new Error(tipo + ' só existe no Brasil. Para outros países use "documento" ou "codigoPostal".');
    }
    opcoes.pais = pais.codigo;
  }
  if (values['sem-formato']) opcoes.formatado = false;
  if (values.alfanumerico) {
    const doCnpj = tipo === 'cnpj' || tipo === 'empresa' || (tipo === 'documento' && values.tipo?.toLowerCase() === 'cnpj');
    if (!doCnpj) throw new Error('--alfanumerico só vale para cnpj, empresa ou documento com --tipo cnpj.');
    opcoes.alfanumerico = true;
  }

  if (values.quantidade !== undefined) {
    const n = Number(values.quantidade);
    if (!Number.isInteger(n) || n < 0) throw new Error('--quantidade precisa ser um inteiro positivo.');
    opcoes.quantidade = n;
  }

  const comSaida = (texto: string): ResultadoCli =>
    values.saida !== undefined ? { texto, saida: values.saida } : { texto };

  const formatos = [values.sql && '--sql', values.php && '--php', values.csv && '--csv', values.json && '--json'].filter(
    (f): f is string => typeof f === 'string',
  );
  if (formatos.length > 1) {
    throw new Error(formatos.join(' e ') + ' não podem ser usados juntos. Escolha um formato.');
  }

  if (values.separador !== undefined && !values.csv) throw new Error('--separador só vale junto com --csv.');
  if (values.csv && (values.tabela !== undefined || values.dialeto !== undefined)) {
    throw new Error('--tabela e --dialeto só valem junto com --sql. A --tabela também vale com --php --php-formato seeder.');
  }
  if (values.csv) {
    let separador: SeparadorCsv = ';';
    if (values.separador !== undefined) {
      const s = values.separador;
      if (s === ';' || s === 'ponto-e-virgula') separador = ';';
      else if (s === ',' || s === 'virgula') separador = ',';
      else throw new Error('separador desconhecido "' + s + '". Use ";", "," ou os nomes ponto-e-virgula e virgula.');
    }
    return comSaida(csv(tipo as TipoGerador, { ...opcoes, separador } as never));
  }

  const formatoPhp = values['php-formato'];
  if (formatoPhp !== undefined) {
    if (!values.php) throw new Error('--php-formato só vale junto com --php.');
    if (!(FORMATOS_PHP as readonly string[]).includes(formatoPhp)) {
      throw new Error('formato PHP desconhecido "' + formatoPhp + '". Formatos disponíveis: ' + FORMATOS_PHP.join(', ') + '.');
    }
  }
  const seeder = values.php && formatoPhp === 'seeder';
  if (values.bloco !== undefined) {
    if (!seeder) throw new Error('--bloco só vale junto com --php --php-formato seeder.');
    const n = Number(values.bloco);
    if (!Number.isInteger(n) || n < 1) throw new Error('--bloco precisa ser um inteiro maior que zero.');
  }
  if (values.sql) {
    if (values.dialeto !== undefined && !(DIALETOS as readonly string[]).includes(values.dialeto)) {
      throw new Error('dialeto desconhecido "' + values.dialeto + '". Dialetos disponíveis: ' + DIALETOS.join(', ') + '.');
    }
    return comSaida(
      sql(tipo as TipoGerador, {
        ...opcoes,
        ...(values.tabela !== undefined ? { tabela: values.tabela } : {}),
        ...(values.dialeto !== undefined ? { dialeto: values.dialeto as Dialeto } : {}),
      } as never),
    );
  }
  if (values.dialeto !== undefined || (values.tabela !== undefined && !seeder)) {
    throw new Error('--tabela e --dialeto só valem junto com --sql. A --tabela também vale com --php --php-formato seeder.');
  }

  if (values.php) {
    return comSaida(
      php(tipo as TipoGerador, {
        ...opcoes,
        ...(formatoPhp !== undefined ? { formato: formatoPhp as FormatoPhp } : {}),
        ...(values.tabela !== undefined ? { tabela: values.tabela } : {}),
        ...(values.bloco !== undefined ? { bloco: Number(values.bloco) } : {}),
      } as never),
    );
  }

  const gerar = geradores[tipo as TipoGerador] as Gerar<unknown, OpcoesBase>;
  const resultado = rodar(gerar, opcoes as OpcoesBase & { quantidade?: number });

  const itens = Array.isArray(resultado) ? resultado : [resultado];
  const temObjeto = itens.some((i) => typeof i === 'object' && i !== null);
  if (values.json || temObjeto) return comSaida(JSON.stringify(resultado, null, 2) + '\n');
  return comSaida(itens.join('\n') + '\n');
}
