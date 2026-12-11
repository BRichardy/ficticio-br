import assert from 'node:assert/strict';
import { test } from 'node:test';
import { executar } from '../src/cli.ts';
import { json, php, sql } from '../src/index.ts';
import { nomeDoSeeder } from '../src/php.ts';

const COLUNAS_PESSOA = [
  'nome', 'sexo', 'nascimento', 'cpf', 'email', 'telefone', 'endereco_logradouro', 'endereco_numero',
  'endereco_complemento', 'endereco_bairro', 'endereco_cidade', 'endereco_estado', 'endereco_cep',
];

test('todo formato começa com <?php e declare(strict_types=1)', () => {
  for (const formato of ['array', 'plano', 'seeder'] as const) {
    assert.ok(php('pessoa', { seed: 1, formato }).startsWith('<?php\n\ndeclare(strict_types=1);\n\n'), formato);
  }
  assert.ok(php('cpf', { quantidade: 0 }).startsWith('<?php\n\ndeclare(strict_types=1);\n\n'));
  assert.equal(php('pessoa', { seed: 1 }), php('pessoa', { seed: 1, formato: 'array' }));
});

test('plano usa as mesmas colunas do SQL, na mesma ordem', () => {
  const saida = php('pessoa', { seed: 42, formato: 'plano' });
  const colunasPhp = [...saida.matchAll(/^ {8}'(\w+)' =>/gm)].map((m) => m[1]);
  assert.deepEqual(colunasPhp, COLUNAS_PESSOA);
  const colunasSql = /\((".+?")\) VALUES/.exec(sql('pessoa', { seed: 42 }))?.[1]?.replaceAll('"', '').split(', ');
  assert.deepEqual(colunasPhp, colunasSql);
  assert.ok(!saida.includes("'endereco' =>"), 'o endereço não fica aninhado');
  assert.ok(saida.includes("'endereco_complemento' => null,"));
});

test('plano de tipo simples vira linhas com uma coluna', () => {
  const saida = php('cpf', { quantidade: 2, seed: 1, formato: 'plano' });
  assert.equal(saida.match(/'cpf' => '[\d.-]+',/g)?.length, 2);
  assert.ok(php('cpf', { quantidade: 0, formato: 'plano' }).endsWith('return [];\n'));
});

test('seeder do Laravel tem namespace, use, classe final e insert com colunas planas', () => {
  const saida = php('pessoa', { quantidade: 2, seed: 42, formato: 'seeder' });
  assert.ok(saida.includes('namespace Database\\Seeders;\n'));
  assert.ok(saida.includes('use Illuminate\\Database\\Seeder;\n'));
  assert.ok(saida.includes('use Illuminate\\Support\\Facades\\DB;\n'));
  assert.ok(saida.includes('final class PessoasSeeder extends Seeder\n{\n    public function run(): void\n    {\n'));
  assert.ok(saida.includes("        DB::table('pessoas')->insert([\n            [\n                'nome' => "));
  assert.ok(saida.includes("'endereco_cidade' => "));
  assert.equal(saida.match(/DB::table\(/g)?.length, 1);
  assert.ok(saida.endsWith('        ]);\n    }\n}\n'));
});

test('seeder com seed fixa tem saída estável', () => {
  const saida = php('cpf', { quantidade: 2, seed: 1, formato: 'seeder' });
  assert.equal(
    saida,
    `<?php

declare(strict_types=1);

namespace Database\\Seeders;

use Illuminate\\Database\\Seeder;
use Illuminate\\Support\\Facades\\DB;

// Dados fictícios gerados pelo ficticio-br, só para testes.
final class CpfsSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('cpfs')->insert([
            [
                'cpf' => '893.809.481-23',
            ],
            [
                'cpf' => '477.935.071-93',
            ],
        ]);
    }
}
`,
  );
});

test('o seeder usa a tabela padrão do tipo, e a tabela pode ser trocada', () => {
  assert.ok(php('endereco', { seed: 1, formato: 'seeder' }).includes("DB::table('enderecos')"));
  assert.ok(php('endereco', { seed: 1, formato: 'seeder' }).includes('final class EnderecosSeeder '));
  const saida = php('pessoa', { seed: 1, formato: 'seeder', tabela: 'clientes' });
  assert.ok(saida.includes("DB::table('clientes')"));
  assert.ok(saida.includes('final class ClientesSeeder extends Seeder'));
});

test('o nome da classe vem da tabela em PascalCase mais Seeder', () => {
  assert.equal(nomeDoSeeder('pessoas'), 'PessoasSeeder');
  assert.equal(nomeDoSeeder('codigos_postais'), 'CodigosPostaisSeeder');
  assert.equal(nomeDoSeeder('Clientes_VIP'), 'ClientesVIPSeeder');
  assert.equal(nomeDoSeeder('_x_'), 'XSeeder');
  assert.equal(nomeDoSeeder('v2_users'), 'V2UsersSeeder');
  assert.throws(() => nomeDoSeeder('2025_pessoas'), /nome de classe válido/);
  assert.throws(() => nomeDoSeeder('___'), /nome de classe válido/);
  assert.throws(() => php('cpf', { formato: 'seeder', tabela: '1clientes' }), /nome de classe válido/);
  assert.ok(php('codigoPostal', { seed: 1, formato: 'seeder' }).includes('final class CodigosPostaisSeeder '));
});

test('nome de tabela inválido no seeder é recusado, como no SQL', () => {
  for (const ruim of ['', 'a b', "a'; DROP TABLE x; --", 'a"b', 'a-b', 'ação']) {
    assert.throws(() => php('cpf', { formato: 'seeder', tabela: ruim }), /nome da tabela/);
  }
});

test('quantidade grande é dividida em inserts de 500 linhas', () => {
  const saida = php('cpf', { quantidade: 1203, seed: 1, formato: 'seeder' });
  assert.equal(saida.match(/DB::table\('cpfs'\)->insert\(/g)?.length, 3);
  assert.equal(saida.match(/'cpf' =>/g)?.length, 1203);
  assert.equal(php('cpf', { quantidade: 500, seed: 1, formato: 'seeder' }).match(/->insert\(/g)?.length, 1);
  assert.equal(php('cpf', { quantidade: 501, seed: 1, formato: 'seeder' }).match(/->insert\(/g)?.length, 2);
});

test('o bloco pode ser trocado, e valores ruins são recusados', () => {
  const saida = php('cpf', { quantidade: 7, seed: 1, formato: 'seeder', bloco: 3 });
  assert.equal(saida.match(/->insert\(/g)?.length, 3);
  assert.equal(saida.match(/'cpf' =>/g)?.length, 7);
  for (const ruim of [0, -1, 1.5, Number.NaN]) {
    assert.throws(() => php('cpf', { formato: 'seeder', bloco: ruim }), /bloco/);
  }
});

test('seeder com quantidade zero não faz insert', () => {
  const saida = php('pessoa', { quantidade: 0, formato: 'seeder' });
  assert.ok(!saida.includes('->insert('));
  assert.ok(saida.includes('// Nenhuma linha gerada.'));
});

test('formato desconhecido e tabela fora do seeder dão erro claro', () => {
  assert.throws(() => php('cpf', { formato: 'yaml' as never }), /formato PHP "yaml" desconhecido. Use array, plano, seeder/);
  assert.throws(() => php('cpf', { tabela: 'x' }), /só vale com o formato seeder/);
  assert.throws(() => php('cpf', { formato: 'plano', tabela: 'x' }), /só vale com o formato seeder/);
});

test('mesma seed, mesmo PHP, e os formatos não mexem nos geradores', () => {
  for (const formato of ['array', 'plano', 'seeder'] as const) {
    assert.equal(php('pessoa', { quantidade: 5, seed: 'abc', formato }), php('pessoa', { quantidade: 5, seed: 'abc', formato }));
  }
  const antes = json('pessoa', { quantidade: 3, seed: 42 });
  php('pessoa', { quantidade: 3, seed: 42, formato: 'seeder' });
  assert.equal(json('pessoa', { quantidade: 3, seed: 42 }), antes);
});

test('CLI --php-formato imprime o mesmo que a biblioteca', () => {
  assert.equal(executar(['pessoa', '-n', '3', '-s', '42', '--php', '--php-formato', 'plano']), php('pessoa', { quantidade: 3, seed: 42, formato: 'plano' }));
  assert.equal(executar(['pessoa', '-s', '42', '--php', '--php-formato', 'array']), php('pessoa', { seed: 42 }));
  assert.equal(
    executar(['pessoa', '-n', '3', '-s', '42', '--php', '--php-formato', 'seeder', '--tabela', 'clientes', '--bloco', '2']),
    php('pessoa', { quantidade: 3, seed: 42, formato: 'seeder', tabela: 'clientes', bloco: 2 }),
  );
  assert.equal(executar(['cpf', '-s', '1', '--php', '--php-formato', 'seeder']), php('cpf', { seed: 1, formato: 'seeder' }));
});

test('CLI --php-formato, --tabela e --bloco têm erros claros em português', () => {
  assert.throws(() => executar(['cpf', '--php', '--php-formato', 'yaml']), /formato PHP desconhecido "yaml".*array, plano, seeder/);
  assert.throws(() => executar(['cpf', '--php-formato', 'plano']), /--php-formato só vale junto com --php/);
  assert.throws(() => executar(['cpf', '--sql', '--php-formato', 'plano']), /--php-formato só vale junto com --php/);
  assert.throws(() => executar(['cpf', '--php', '--php-formato', 'plano', '--tabela', 'x']), /só valem junto com --sql.*seeder/);
  assert.throws(() => executar(['cpf', '--php', '--tabela', 'x']), /só valem junto com --sql/);
  assert.throws(() => executar(['cpf', '--tabela', 'x']), /só valem junto com --sql/);
  assert.throws(() => executar(['cpf', '--php', '--php-formato', 'seeder', '--dialeto', 'mysql']), /só valem junto com --sql/);
  assert.throws(() => executar(['cpf', '--php', '--php-formato', 'seeder', '--tabela', 'a b']), /nome da tabela/);
  assert.throws(() => executar(['cpf', '--php', '--php-formato', 'seeder', '--tabela', '9x']), /nome de classe válido/);
  assert.throws(() => executar(['cpf', '--php', '--bloco', '5']), /--bloco só vale junto com --php --php-formato seeder/);
  assert.throws(() => executar(['cpf', '--php', '--php-formato', 'plano', '--bloco', '5']), /--bloco só vale/);
  assert.throws(() => executar(['cpf', '--php', '--php-formato', 'seeder', '--bloco', '0']), /--bloco precisa ser um inteiro maior que zero/);
  assert.throws(() => executar(['cpf', '--php', '--php-formato', 'seeder', '--bloco', 'x']), /--bloco precisa/);
  assert.throws(() => executar(['cpf', '--php', '--php-formato', 'plano', '--json']), /--php e --json/);
});

test('--tabela continua valendo com --sql', () => {
  assert.equal(executar(['cpf', '-s', '1', '--sql', '--tabela', 'clientes']), sql('cpf', { seed: 1, tabela: 'clientes' }));
});
