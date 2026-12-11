import { parseArgs } from 'node:util';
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
  const paises = listarPaises().map((p) => `${p.codigo} (${p.nome})`).join(', ');
  return `ficticio-br gera dados fictícios para testes e demos. Começou pelo Brasil.

Uso
  ficticio-br <tipo> [opções]

Tipos
  ${TIPOS_GERADOR.join(', ')}

Opções
  -n, --quantidade <n>   quantos gerar (padrão 1)
  -s, --seed <valor>     mesma seed, mesma saída
  -p, --pais <código>    país com 2 letras (padrão BR). Disponíveis ${paises}
  -e, --estado <UF>      limita a um estado, por exemplo BA
  -c, --cidade <nome>    limita a uma cidade do estado
      --sexo <f|m>       para nome e pessoa
      --tipo <valor>     fixo ou celular em telefone, cpf ou cnpj em documento
      --sem-formato      sem pontos, traços e parênteses
  -j, --json             sempre imprime JSON
      --sql              imprime comandos INSERT, um por linha gerada
      --php              imprime um arquivo PHP com return [ ... ], para seeders e fixtures
      --php-formato <f>  array (padrão, endereço aninhado), plano (colunas do SQL) ou seeder (classe do Laravel), para o --php
      --bloco <n>        linhas por insert no seeder (padrão ${BLOCO_PADRAO_PHP}), para o --php-formato seeder
      --tabela <nome>    nome da tabela no --sql e no seeder (padrão, o plural do tipo, como pessoas)
      --dialeto <nome>   postgres, mysql, sqlserver ou sqlite (padrão postgres), para o --sql
  -h, --ajuda            mostra esta ajuda

Exemplos
  ficticio-br cpf
  ficticio-br pessoa --quantidade 3 --seed 42
  ficticio-br endereco --estado BA --cidade Salvador
  ficticio-br pessoa --quantidade 10 --seed 42 --sql --tabela clientes --dialeto mysql
  ficticio-br pessoa --quantidade 10 --seed 42 --php > pessoas.php
  ficticio-br pessoa --quantidade 10 --seed 42 --php --php-formato seeder --tabela clientes > ClientesSeeder.php

Os dados são fictícios e servem só para testes.
`;
}

/** Geradores que só existem no Brasil. */
const SO_BRASIL: readonly string[] = ['cpf', 'cnpj', 'cep'];

/** Roda o comando e devolve o texto a imprimir. Lança Error em caso de uso errado. */
export function executar(argv: string[]): string {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      quantidade: { type: 'string', short: 'n' },
      seed: { type: 'string', short: 's' },
      pais: { type: 'string', short: 'p' },
      estado: { type: 'string', short: 'e' },
      cidade: { type: 'string', short: 'c' },
      sexo: { type: 'string' },
      tipo: { type: 'string' },
      'sem-formato': { type: 'boolean' },
      json: { type: 'boolean', short: 'j' },
      sql: { type: 'boolean' },
      php: { type: 'boolean' },
      'php-formato': { type: 'string' },
      bloco: { type: 'string' },
      tabela: { type: 'string' },
      dialeto: { type: 'string' },
      ajuda: { type: 'boolean', short: 'h' },
    },
  });

  const tipo = positionals[0];
  if (values.ajuda || tipo === undefined) return ajuda();
  if (!TIPOS_GERADOR.includes(tipo as TipoGerador)) {
    throw new Error(`tipo desconhecido "${tipo}". Tipos disponíveis: ${TIPOS_GERADOR.join(', ')}.`);
  }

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
  if (values.pais !== undefined) {
    const pais = obterPais(values.pais); // dá erro claro se não existir
    if (SO_BRASIL.includes(tipo) && pais.codigo !== PAIS_PADRAO) {
      throw new Error(`${tipo} só existe no Brasil. Para outros países use "documento" ou "codigoPostal".`);
    }
    opcoes.pais = pais.codigo;
  }
  if (values['sem-formato']) opcoes.formatado = false;

  const comLista = values.quantidade !== undefined;
  if (comLista) {
    const n = Number(values.quantidade);
    if (!Number.isInteger(n) || n < 0) throw new Error('--quantidade precisa ser um inteiro positivo.');
    opcoes.quantidade = n;
  }

  if (values.sql && values.php) throw new Error('--sql e --php não podem ser usados juntos. Escolha um formato.');
  if (values.php && values.json) throw new Error('--php e --json não podem ser usados juntos. Escolha um formato.');
  const formatoPhp = values['php-formato'];
  if (formatoPhp !== undefined) {
    if (!values.php) throw new Error('--php-formato só vale junto com --php.');
    if (!(FORMATOS_PHP as readonly string[]).includes(formatoPhp)) {
      throw new Error(`formato PHP desconhecido "${formatoPhp}". Formatos disponíveis: ${FORMATOS_PHP.join(', ')}.`);
    }
  }
  const seeder = values.php && formatoPhp === 'seeder';
  if (values.bloco !== undefined) {
    if (!seeder) throw new Error('--bloco só vale junto com --php --php-formato seeder.');
    const n = Number(values.bloco);
    if (!Number.isInteger(n) || n < 1) throw new Error('--bloco precisa ser um inteiro maior que zero.');
  }
  if (values.sql) {
    if (values.json) throw new Error('--sql e --json não podem ser usados juntos. Escolha um formato.');
    if (values.dialeto !== undefined && !(DIALETOS as readonly string[]).includes(values.dialeto)) {
      throw new Error(`dialeto desconhecido "${values.dialeto}". Dialetos disponíveis: ${DIALETOS.join(', ')}.`);
    }
    return sql(tipo as TipoGerador, {
      ...opcoes,
      ...(values.tabela !== undefined ? { tabela: values.tabela } : {}),
      ...(values.dialeto !== undefined ? { dialeto: values.dialeto as Dialeto } : {}),
    } as never);
  }
  if (values.dialeto !== undefined || (values.tabela !== undefined && !seeder)) {
    throw new Error('--tabela e --dialeto só valem junto com --sql. A --tabela também vale com --php --php-formato seeder.');
  }

  if (values.php) {
    return php(tipo as TipoGerador, {
      ...opcoes,
      ...(formatoPhp !== undefined ? { formato: formatoPhp as FormatoPhp } : {}),
      ...(values.tabela !== undefined ? { tabela: values.tabela } : {}),
      ...(values.bloco !== undefined ? { bloco: Number(values.bloco) } : {}),
    } as never);
  }

  const gerar = geradores[tipo as TipoGerador] as Gerar<unknown, OpcoesBase>;
  const resultado = rodar(gerar, opcoes as OpcoesBase & { quantidade?: number });

  const itens = Array.isArray(resultado) ? resultado : [resultado];
  const temObjeto = itens.some((i) => typeof i === 'object' && i !== null);
  if (values.json || temObjeto) return JSON.stringify(resultado, null, 2) + '\n';
  return itens.join('\n') + '\n';
}
