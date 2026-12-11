import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { json, php } from '../src/index.ts';
import { stringPhp } from '../src/php.ts';

// Estes testes usam o PHP de verdade. Sem o php no PATH, eles são pulados (o CI do GitHub tem PHP).
const temPhp = spawnSync('php', ['-v']).status === 0;
const opcoes = { skip: temPhp ? false : 'php não encontrado no PATH' };
const pasta = mkdtempSync(join(tmpdir(), 'ficticio-br-php-'));
after(() => rmSync(pasta, { recursive: true, force: true }));

function arquivo(nome: string, conteudo: string): string {
  const caminho = join(pasta, nome);
  writeFileSync(caminho, conteudo);
  return caminho;
}

function rodarPhp(args: string[]): string {
  const r = spawnSync('php', args, { encoding: 'utf8' });
  assert.equal(r.status, 0, `php ${args.join(' ')}\n${r.stdout}${r.stderr}`);
  return r.stdout;
}

/** Carrega o arquivo com return [ ... ] e devolve o conteúdo em JSON, como o PHP enxerga. */
function carregar(caminho: string): unknown {
  return JSON.parse(rodarPhp(['-r', `echo json_encode(require $argv[1], JSON_UNESCAPED_UNICODE);`, caminho]));
}

/** O JSON do gerador não traz o complemento quando não existe, o PHP traz null. */
function comComplemento<T extends { endereco?: Record<string, unknown> }>(p: T): T {
  if (!p.endereco) return p;
  const { logradouro, numero, complemento = null, bairro, cidade, estado, cep } = p.endereco;
  return { ...p, endereco: { logradouro, numero, complemento, bairro, cidade, estado, cep } };
}

test('php -l aprova os três formatos', opcoes, () => {
  for (const formato of ['array', 'plano', 'seeder'] as const) {
    for (const quantidade of [0, 1, 40]) {
      const caminho = arquivo(`${formato}-${quantidade}.php`, php('pessoa', { quantidade, seed: 42, formato }));
      assert.match(rodarPhp(['-l', caminho]), /No syntax errors detected/);
    }
  }
  assert.match(rodarPhp(['-l', arquivo('cpf.php', php('cpf', { quantidade: 3, seed: 1 }))]), /No syntax errors/);
});

test('o array carregado pelo PHP é igual ao JSON do gerador, com seed fixa', opcoes, () => {
  const esperado = (JSON.parse(json('pessoa', { quantidade: 60, seed: 42 })) as { endereco: Record<string, unknown> }[]).map(comComplemento);
  assert.deepEqual(carregar(arquivo('a.php', php('pessoa', { quantidade: 60, seed: 42 }))), esperado);
  const um = JSON.parse(json('pessoa', { quantidade: 1, seed: 42 })) as { endereco: Record<string, unknown> }[];
  assert.deepEqual(carregar(arquivo('b.php', php('pessoa', { seed: 42 }))), um.map(comComplemento));
  assert.deepEqual(carregar(arquivo('c.php', php('cpf', { quantidade: 5, seed: 1 }))), JSON.parse(json('cpf', { quantidade: 5, seed: 1 })));
  assert.deepEqual(carregar(arquivo('d.php', php('endereco', { quantidade: 40, seed: 3 }))), (JSON.parse(json('endereco', { quantidade: 40, seed: 3 })) as Record<string, unknown>[]).map((e) => comComplemento({ endereco: e }).endereco));
});

test('o formato plano carregado pelo PHP tem as colunas do SQL e os mesmos valores', opcoes, () => {
  const original = JSON.parse(json('pessoa', { quantidade: 30, seed: 9 })) as { endereco: Record<string, unknown>; [k: string]: unknown }[];
  const esperado = original.map((p) => {
    const { endereco, ...resto } = comComplemento(p);
    return { ...resto, ...Object.fromEntries(Object.entries(endereco!).map(([k, v]) => [`endereco_${k}`, v])) };
  });
  assert.deepEqual(carregar(arquivo('plano.php', php('pessoa', { quantidade: 30, seed: 9, formato: 'plano' }))), esperado);
});

// Faz de conta que o Laravel existe, só o bastante para rodar o seeder e ver o que ele insere.
const FALSO_LARAVEL = `<?php
declare(strict_types=1);
namespace Illuminate\\Database { class Seeder {} }
namespace Illuminate\\Support\\Facades {
    final class DB {
        public static array $chamadas = [];
        public static function table(string $tabela): object {
            return new class($tabela) {
                public function __construct(private string $tabela) {}
                public function insert(array $linhas): bool { DB::$chamadas[] = ['tabela' => $this->tabela, 'linhas' => $linhas]; return true; }
            };
        }
    }
}
`;

function rodarSeeder(codigo: string, classe: string): { tabela: string; linhas: Record<string, unknown>[] }[] {
  const falso = arquivo('laravel.php', FALSO_LARAVEL);
  const seeder = arquivo(`${classe}.php`, codigo);
  const script = `require $argv[1]; require $argv[2]; (new \\Database\\Seeders\\${classe}())->run(); echo json_encode(\\Illuminate\\Support\\Facades\\DB::$chamadas, JSON_UNESCAPED_UNICODE);`;
  return JSON.parse(rodarPhp(['-r', script, falso, seeder]));
}

test('o seeder, rodado com um Laravel de mentira, insere as mesmas linhas do formato plano', opcoes, () => {
  const plano = carregar(arquivo('p.php', php('pessoa', { quantidade: 30, seed: 7, formato: 'plano' }))) as Record<string, unknown>[];
  const chamadas = rodarSeeder(php('pessoa', { quantidade: 30, seed: 7, formato: 'seeder' }), 'PessoasSeeder');
  assert.equal(chamadas.length, 1);
  assert.equal(chamadas[0]?.tabela, 'pessoas');
  assert.deepEqual(chamadas[0]?.linhas, plano);
});

test('o seeder em blocos insere todas as linhas, na ordem, em vários inserts', opcoes, () => {
  const plano = carregar(arquivo('q.php', php('cpf', { quantidade: 1203, seed: 2, formato: 'plano' }))) as Record<string, unknown>[];
  const chamadas = rodarSeeder(php('cpf', { quantidade: 1203, seed: 2, formato: 'seeder', tabela: 'codigos_postais' }), 'CodigosPostaisSeeder');
  assert.deepEqual(chamadas.map((c) => c.linhas.length), [500, 500, 203]);
  assert.ok(chamadas.every((c) => c.tabela === 'codigos_postais'));
  assert.deepEqual(chamadas.flatMap((c) => c.linhas), plano);
  assert.deepEqual(rodarSeeder(php('cpf', { quantidade: 0, formato: 'seeder' }), 'CpfsSeeder'), []);
});

test('textos com aspas, barras e cifrão sobrevivem ao PHP', opcoes, () => {
  // O gerador não produz esses textos, então a conferência vai pelo escape direto.
  const textos = ["Sant'Ana d'Ávila", 'a\\b', "\\'", '$nome {$x} "aspas"', 'linha 1\nlinha 2', 'ação ✓ 日本'];
  for (const t of textos) {
    const caminho = arquivo('s.php', `<?php\nreturn ${stringPhp(t)};\n`);
    assert.equal(rodarPhp(['-r', 'echo require $argv[1];', caminho]), t);
  }
});
