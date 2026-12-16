import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { executar, executarComSaida } from '../src/cli.ts';
import { campoCsv } from '../src/csv.ts';
import { csv, empresa, pessoa, sql } from '../src/index.ts';

/** Leitor de CSV pequeno, só para os testes, seguindo a RFC 4180. */
function lerCsv(texto: string, separador: string): string[][] {
  const linhas: string[][] = [];
  let linha: string[] = [];
  let campo = '';
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === separador) {
      linha.push(campo);
      campo = '';
    } else if (c === '\r' && texto[i + 1] === '\n') {
      linha.push(campo);
      linhas.push(linha);
      linha = [];
      campo = '';
      i++;
    } else campo += c;
  }
  return linhas;
}

test('campo CSV só ganha aspas quando precisa, e aspas internas são dobradas', () => {
  assert.equal(campoCsv('simples', ';'), 'simples');
  assert.equal(campoCsv('a;b', ';'), '"a;b"');
  assert.equal(campoCsv('a;b', ','), 'a;b');
  assert.equal(campoCsv('a,b', ','), '"a,b"');
  assert.equal(campoCsv('a,b', ';'), 'a,b');
  assert.equal(campoCsv('diz "oi"', ';'), '"diz ""oi"""');
  assert.equal(campoCsv('linha 1\nlinha 2', ';'), '"linha 1\nlinha 2"');
  assert.equal(campoCsv('linha 1\r\nlinha 2', ';'), '"linha 1\r\nlinha 2"');
  assert.equal(campoCsv(' espaço ', ';'), '" espaço "');
  assert.equal(campoCsv(null, ';'), '');
  assert.equal(campoCsv(42, ';'), '42');
  assert.equal(campoCsv(true, ';'), 'true');
  assert.equal(campoCsv("Sant'Ana", ';'), "Sant'Ana");
});

test('CSV tem cabeçalho, CRLF e ponto e vírgula por padrão', () => {
  const saida = csv('pessoa', { quantidade: 3, seed: 42 });
  const linhas = saida.split('\r\n');
  assert.equal(linhas.length, 5); // cabeçalho, 3 linhas e o fim depois do último CRLF
  assert.equal(linhas[4], '');
  assert.equal(
    linhas[0],
    'nome;sexo;nascimento;cpf;email;telefone;endereco_logradouro;endereco_numero;endereco_complemento;endereco_bairro;endereco_cidade;endereco_estado;endereco_cep',
  );
  assert.ok(!saida.replace(/\r\n/g, '').includes('\n'));
  const p = pessoa({ seed: 42 });
  assert.ok(linhas[1]?.startsWith(p.nome + ';'));
});

test('separador vírgula põe aspas nos campos com vírgula', () => {
  const saida = csv('empresa', { quantidade: 50, seed: 42, separador: ',' });
  const linhas = lerCsv(saida, ',');
  assert.equal(linhas.length, 51);
  const col = linhas[0]!.indexOf('cnaePrincipal_descricao');
  const empresas = empresa({ quantidade: 50, seed: 42 });
  empresas.forEach((e, i) => assert.equal(linhas[i + 1]![col], e.cnaePrincipal.descricao));
  assert.ok(empresas.some((e) => e.cnaePrincipal.descricao.includes(',')));
  assert.ok(saida.includes('",'));
});

test('CSV e SQL usam as mesmas colunas e os mesmos valores', () => {
  for (const tipo of ['pessoa', 'endereco', 'empresa'] as const) {
    const tabela = lerCsv(csv(tipo, { quantidade: 20, seed: 7 }), ';');
    const inserts = sql(tipo, { quantidade: 20, seed: 7 }).trimEnd().split('\n');
    const colunasSql = /\((.+?)\) VALUES/.exec(inserts[0]!)![1]!.split(', ').map((c) => c.replace(/"/g, ''));
    assert.deepEqual(tabela[0], colunasSql);
    inserts.forEach((linha, i) => {
      const valores = /VALUES \((.*)\);$/.exec(linha)![1]!;
      // Compara pelos campos lidos do CSV, trocando campo vazio por NULL.
      const doCsv = tabela[i + 1]!.map((v) => (v === '' ? 'NULL' : "'" + v.replace(/'/g, "''") + "'"));
      assert.equal(doCsv.join(', '), valores);
    });
  }
});

test('complemento ausente vira campo vazio e a coluna continua lá', () => {
  const linhas = lerCsv(csv('endereco', { quantidade: 40, seed: 3 }), ';');
  const col = linhas[0]!.indexOf('complemento');
  assert.ok(col > 0);
  assert.ok(linhas.slice(1).some((l) => l[col] === ''));
  assert.ok(linhas.every((l) => l.length === linhas[0]!.length));
});

test('cabeçalho pode ser desligado, e quantidade 0 dá saída vazia', () => {
  const sem = csv('cpf', { quantidade: 2, seed: 1, cabecalho: false }).split('\r\n');
  assert.equal(sem.length, 3);
  assert.ok(!sem[0]!.includes('cpf'));
  assert.equal(csv('pessoa', { quantidade: 0 }), '');
});

test('tipos simples viram uma coluna com o nome do tipo', () => {
  assert.match(csv('cpf', { seed: 1 }), /^cpf\r\n[\d.-]+\r\n$/);
  assert.match(csv('codigoPostal', { seed: 1 }), /^codigo_postal\r\n/);
});

test('sócios viram uma coluna com JSON, entre aspas', () => {
  const linhas = lerCsv(csv('empresa', { quantidade: 5, seed: 1, socios: 2, porte: 'ME' }), ';');
  const col = linhas[0]!.indexOf('socios');
  assert.ok(col > 0);
  const socios = JSON.parse(linhas[1]![col]!) as { cpf: string }[];
  assert.equal(socios.length, 2);
});

test('separador inválido dá erro claro, e a mesma seed dá o mesmo CSV', () => {
  assert.throws(() => csv('cpf', { separador: '|' as never }), /separador "\|" inválido/);
  assert.equal(csv('empresa', { quantidade: 5, seed: 'x' }), csv('empresa', { quantidade: 5, seed: 'x' }));
});

test('CLI --csv imprime o mesmo que a biblioteca', () => {
  assert.equal(executar(['empresa', '-n', '3', '-s', '42', '--csv']), csv('empresa', { quantidade: 3, seed: 42 }));
  assert.equal(
    executar(['pessoa', '-n', '3', '-s', '42', '--csv', '--separador', ',']),
    csv('pessoa', { quantidade: 3, seed: 42, separador: ',' }),
  );
  assert.equal(
    executar(['pessoa', '-n', '3', '-s', '42', '--csv', '--separador', 'virgula']),
    csv('pessoa', { quantidade: 3, seed: 42, separador: ',' }),
  );
  assert.equal(
    executar(['endereco', '-e', 'BA', '-s', '1', '--csv', '--separador', ';']),
    csv('endereco', { estado: 'BA', seed: 1 }),
  );
});

test('CLI --csv tem erros claros', () => {
  assert.throws(() => executar(['cpf', '--csv', '--separador', '|']), /separador desconhecido/);
  assert.throws(() => executar(['cpf', '--separador', ';']), /--separador só vale junto com --csv/);
  assert.throws(() => executar(['cpf', '--csv', '--sql']), /--sql e --csv não podem ser usados juntos/);
  assert.throws(() => executar(['cpf', '--csv', '--json']), /--csv e --json não podem ser usados juntos/);
  assert.throws(() => executar(['cpf', '--csv', '--php']), /--php e --csv não podem ser usados juntos/);
  assert.throws(() => executar(['cpf', '--csv', '--tabela', 'x']), /só valem junto com --sql/);
});

test('CLI --sql de empresa aceita tabela e dialeto', () => {
  assert.equal(
    executar(['empresa', '-n', '2', '-s', '42', '--sql', '--tabela', 'fornecedores', '--dialeto', 'mysql']),
    sql('empresa', { quantidade: 2, seed: 42, tabela: 'fornecedores', dialeto: 'mysql' }),
  );
  assert.match(sql('empresa', { seed: 1 }), /^INSERT INTO "empresas" \("razaoSocial", /);
});

test('--saida diz o arquivo, e o bin grava nele', () => {
  assert.deepEqual(executarComSaida(['cpf', '-s', '1']), { texto: executar(['cpf', '-s', '1']) });
  assert.equal(executarComSaida(['cpf', '-s', '1', '-o', 'a.txt']).saida, 'a.txt');
  assert.throws(() => executar(['cpf', '--saida', ' ']), /--saida precisa/);

  const pasta = mkdtempSync(join(tmpdir(), 'ficticio-br-'));
  try {
    const arquivo = join(pasta, 'empresas.csv');
    const r = spawnSync(process.execPath, ['src/bin.ts', 'empresa', '-n', '4', '-s', '42', '--csv', '--saida', arquivo], {
      encoding: 'utf8',
    });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, '');
    assert.equal(readFileSync(arquivo, 'utf8'), csv('empresa', { quantidade: 4, seed: 42 }));

    const sqlArquivo = join(pasta, 'pessoas.sql');
    const s = spawnSync(process.execPath, ['src/bin.ts', 'pessoa', '-n', '4', '-s', '42', '--sql', '-o', sqlArquivo], {
      encoding: 'utf8',
    });
    assert.equal(s.status, 0, s.stderr);
    assert.equal(readFileSync(sqlArquivo, 'utf8'), sql('pessoa', { quantidade: 4, seed: 42 }));

    const ruim = spawnSync(process.execPath, ['src/bin.ts', 'pessoa', '--saida', join(pasta, 'nao', 'existe.csv')], {
      encoding: 'utf8',
    });
    assert.equal(ruim.status, 1);
    assert.match(ruim.stderr, /ficticio-br:/);
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
});
