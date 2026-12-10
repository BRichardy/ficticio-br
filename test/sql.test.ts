import assert from 'node:assert/strict';
import { test } from 'node:test';
import { executar } from '../src/cli.ts';
import { cpfValido, json, pessoa, sql } from '../src/index.ts';
import { literalSql } from '../src/sql.ts';

test('sql de pessoa em postgres usa aspas duplas e achata o endereço', () => {
  const saida = sql('pessoa', { seed: 42 });
  const p = pessoa({ seed: 42 });
  assert.ok(saida.startsWith('INSERT INTO "pessoas" ("nome", "sexo", "nascimento", "cpf", "email", "telefone", "endereco_logradouro", "endereco_numero", "endereco_complemento", "endereco_bairro", "endereco_cidade", "endereco_estado", "endereco_cep") VALUES ('));
  assert.ok(saida.includes(`'${p.nome}'`));
  assert.ok(saida.includes(`'${p.endereco.cidade}'`));
  assert.ok(saida.endsWith(');\n'));
});

test('cada dialeto usa o seu jeito de citar identificadores', () => {
  assert.match(sql('cpf', { seed: 1, dialeto: 'postgres' }), /^INSERT INTO "cpfs" \("cpf"\) VALUES \('[\d.-]+'\);\n$/);
  assert.match(sql('cpf', { seed: 1, dialeto: 'sqlite' }), /^INSERT INTO "cpfs" \("cpf"\) VALUES /);
  assert.match(sql('cpf', { seed: 1, dialeto: 'mysql' }), /^INSERT INTO `cpfs` \(`cpf`\) VALUES /);
  assert.match(sql('cpf', { seed: 1, dialeto: 'sqlserver' }), /^INSERT INTO \[cpfs\] \(\[cpf\]\) VALUES /);
});

test('o padrão da tabela é o plural do tipo e dá para trocar', () => {
  assert.match(sql('pessoa', { seed: 1 }), /^INSERT INTO "pessoas" /);
  assert.match(sql('endereco', { seed: 1 }), /^INSERT INTO "enderecos" /);
  assert.match(sql('codigoPostal', { seed: 1 }), /^INSERT INTO "codigos_postais" \("codigo_postal"\)/);
  assert.match(sql('cpf', { seed: 1, tabela: 'clientes' }), /^INSERT INTO "clientes" /);
});

test('quantidade gera um INSERT por linha', () => {
  const linhas = sql('pessoa', { quantidade: 3, seed: 42 }).trimEnd().split('\n');
  assert.equal(linhas.length, 3);
  assert.ok(linhas.every((l) => l.startsWith('INSERT INTO "pessoas"') && l.endsWith(');')));
  assert.equal(sql('cpf', { quantidade: 0 }), '');
});

test('tipos simples viram uma coluna com o nome do tipo', () => {
  const saida = sql('cpf', { seed: 7, quantidade: 2 }).trimEnd().split('\n');
  for (const linha of saida) {
    const cpf = /VALUES \('(.+)'\);$/.exec(linha)?.[1] ?? '';
    assert.ok(cpfValido(cpf));
  }
  assert.match(sql('nome', { seed: 1 }), /^INSERT INTO "nomes" \("nome"\) VALUES \('.+'\);\n$/);
});

test('complemento ausente vira NULL e a coluna continua lá', () => {
  const saida = sql('endereco', { quantidade: 40, seed: 3 }).trimEnd().split('\n');
  assert.ok(saida.every((l) => l.includes('"complemento"')));
  assert.ok(saida.some((l) => /\('[^']*', '[^']*', NULL, /.test(l)));
  const com = saida.find((l) => !/\('[^']*', '[^']*', NULL, /.test(l));
  assert.ok(com, 'esperava algum endereço com complemento');
  const unico = sql('endereco', { quantidade: 1, seed: 3 });
  assert.ok(unico.includes('"complemento"'));
});

test('aspas simples são dobradas e a barra invertida só no mysql', () => {
  for (const dialeto of ['postgres', 'sqlite', 'sqlserver'] as const) {
    assert.equal(literalSql("Sant'Ana d'Ávila", dialeto), "'Sant''Ana d''Ávila'");
    assert.equal(literalSql('a\\b', dialeto), "'a\\b'");
  }
  assert.equal(literalSql("Sant'Ana", 'mysql'), "'Sant''Ana'");
  assert.equal(literalSql('a\\b', 'mysql'), "'a\\\\b'");
  assert.equal(literalSql("'; DROP TABLE x; --", 'postgres'), "'''; DROP TABLE x; --'");
});

test('números, booleanos e NULL ficam sem aspas', () => {
  assert.equal(literalSql(42, 'postgres'), '42');
  assert.equal(literalSql(-1.5, 'mysql'), '-1.5');
  assert.equal(literalSql(null, 'sqlite'), 'NULL');
  assert.equal(literalSql(true, 'postgres'), 'TRUE');
  assert.equal(literalSql(false, 'mysql'), 'FALSE');
  assert.equal(literalSql(true, 'sqlserver'), '1');
  assert.equal(literalSql(false, 'sqlite'), '0');
  assert.throws(() => literalSql(Number.NaN, 'postgres'), /número inválido/);
});

test('nome de tabela inválido é recusado', () => {
  for (const ruim of ['', 'a b', 'a;DROP TABLE x', 'a"b', 'a-b', 'tabela`', 'ação']) {
    assert.throws(() => sql('cpf', { tabela: ruim }), /nome da tabela/);
  }
  assert.doesNotThrow(() => sql('cpf', { tabela: 'Tabela_2' }));
});

test('dialeto desconhecido dá erro claro', () => {
  assert.throws(() => sql('cpf', { dialeto: 'oracle' as never }), /dialeto "oracle" desconhecido/);
});

test('mesma seed, mesmo SQL, e a saída dos geradores não muda', () => {
  assert.equal(sql('pessoa', { quantidade: 5, seed: 'abc' }), sql('pessoa', { quantidade: 5, seed: 'abc' }));
  assert.notEqual(sql('pessoa', { seed: 1 }), sql('pessoa', { seed: 2 }));
  const antes = json('pessoa', { quantidade: 2, seed: 42 });
  sql('pessoa', { quantidade: 2, seed: 42 });
  assert.equal(json('pessoa', { quantidade: 2, seed: 42 }), antes);
});

test('opções do gerador chegam ao SQL', () => {
  const saida = sql('pessoa', { quantidade: 5, seed: 1, estado: 'BA', cidade: 'Salvador', formatado: false });
  for (const linha of saida.trimEnd().split('\n')) {
    assert.ok(linha.includes("'Salvador', 'BA', '"));
    assert.match(linha, /'\d{11}'/);
  }
});

test('CLI --sql imprime o mesmo que a biblioteca', () => {
  assert.equal(
    executar(['pessoa', '-n', '3', '-s', '42', '--sql']),
    sql('pessoa', { quantidade: 3, seed: 42 }),
  );
  assert.equal(
    executar(['pessoa', '-s', '42', '--sql', '--tabela', 'clientes', '--dialeto', 'mysql']),
    sql('pessoa', { seed: 42, tabela: 'clientes', dialeto: 'mysql' }),
  );
  assert.equal(
    executar(['endereco', '-e', 'BA', '-c', 'Salvador', '-s', '1', '--sql']),
    sql('endereco', { estado: 'BA', cidade: 'Salvador', seed: 1 }),
  );
});

test('CLI --sql tem erros claros em português', () => {
  assert.throws(() => executar(['cpf', '--sql', '--dialeto', 'oracle']), /dialeto desconhecido "oracle".*postgres, mysql, sqlserver, sqlite/);
  assert.throws(() => executar(['cpf', '--sql', '--tabela', 'a b']), /nome da tabela/);
  assert.throws(() => executar(['cpf', '--tabela', 'x']), /só valem junto com --sql/);
  assert.throws(() => executar(['cpf', '--dialeto', 'mysql']), /só valem junto com --sql/);
  assert.throws(() => executar(['cpf', '--sql', '--json']), /--sql e --json/);
});

test('as colunas são as mesmas com ou sem complemento sorteado', () => {
  const colunas = (linha: string) => /\((".+?")\) VALUES/.exec(linha)?.[1];
  const linhas = sql('pessoa', { quantidade: 30, seed: 9 }).trimEnd().split('\n');
  assert.ok(linhas.some((l) => l.includes(', NULL, ')));
  assert.equal(new Set(linhas.map(colunas)).size, 1);
});
