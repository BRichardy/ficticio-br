import assert from 'node:assert/strict';
import { test } from 'node:test';
import { executar } from '../src/cli.ts';
import { cpfValido, endereco, json, pessoa, php } from '../src/index.ts';
import { stringPhp } from '../src/php.ts';

/**
 * Leitor mínimo do PHP que o ficticio-br gera, só para conferir que a saída diz o que deveria.
 * Entende arrays curtos, strings entre aspas simples, null, true, false e números.
 */
function lerPhp(codigo: string): unknown {
  const corpo = /^<\?php\n\ndeclare\(strict_types=1\);\n\n(?:\/\/[^\n]*\n)?return (.*);\n$/s.exec(codigo)?.[1];
  assert.ok(corpo !== undefined, 'esperava <?php e return [ ... ];');
  let i = 0;
  const espaco = () => {
    while (/\s/.test(corpo[i] ?? '')) i++;
  };
  const valor = (): unknown => {
    espaco();
    const c = corpo[i];
    if (c === "'") {
      let texto = '';
      i++;
      while (corpo[i] !== "'") {
        if (corpo[i] === '\\') i++;
        texto += corpo[i++];
      }
      i++;
      return texto;
    }
    if (c === '[') {
      i++;
      const lista: unknown[] = [];
      const obj: Record<string, unknown> = {};
      let assoc = false;
      for (;;) {
        espaco();
        if (corpo[i] === ']') break;
        const v = valor();
        espaco();
        if (corpo.startsWith('=>', i)) {
          i += 2;
          assoc = true;
          obj[v as string] = valor();
        } else {
          lista.push(v);
        }
        espaco();
        if (corpo[i] === ',') i++;
      }
      i++;
      return assoc ? obj : lista;
    }
    const palavra = /^(null|true|false|-?\d+(\.\d+)?)/.exec(corpo.slice(i))?.[1];
    assert.ok(palavra, `valor PHP inesperado em ${corpo.slice(i, i + 20)}`);
    i += palavra.length;
    return palavra === 'null' ? null : palavra === 'true' ? true : palavra === 'false' ? false : Number(palavra);
  };
  const resultado = valor();
  espaco();
  assert.equal(i, corpo.length, 'sobrou texto depois do array');
  return resultado;
}

test('php de pessoa com seed fixa tem saída estável', () => {
  assert.equal(
    php('pessoa', { seed: 42 }),
    `<?php

declare(strict_types=1);

// Dados fictícios gerados pelo ficticio-br, só para testes.
return [
    [
        'nome' => 'Raimundo Lopes Rodrigues',
        'sexo' => 'm',
        'nascimento' => '1993-06-26',
        'cpf' => '451.687.793-79',
        'email' => 'raimundo.rodrigues@example.net',
        'telefone' => '(88) 98397-8524',
        'endereco' => [
            'logradouro' => 'Rua dos Ipês',
            'numero' => '593',
            'complemento' => null,
            'bairro' => 'Centro',
            'cidade' => 'Juazeiro do Norte',
            'estado' => 'CE',
            'cep' => '63001-526',
        ],
    ],
];
`,
  );
});

test('o arquivo começa com <?php e termina com o return fechado', () => {
  const saida = php('pessoa', { quantidade: 2, seed: 1 });
  assert.ok(saida.startsWith('<?php\n\ndeclare(strict_types=1);\n'));
  assert.ok(saida.includes('\nreturn [\n'));
  assert.ok(saida.endsWith('\n];\n'));
  assert.ok(!saida.includes('array('), 'só a sintaxe curta de arrays');
});

test('sem quantidade, ou com quantidade 1, o resultado também é uma lista', () => {
  const sem = lerPhp(php('cpf', { seed: 5 })) as string[];
  assert.ok(Array.isArray(sem));
  assert.equal(sem.length, 1);
  assert.ok(cpfValido(sem[0] as string));
  assert.equal(php('cpf', { seed: 5 }), php('cpf', { seed: 5, quantidade: 1 }));
  const pessoas = lerPhp(php('pessoa', { seed: 5 })) as unknown[];
  assert.equal(pessoas.length, 1);
});

test('quantidade gera uma lista com a quantidade pedida, e zero gera lista vazia', () => {
  assert.equal((lerPhp(php('pessoa', { quantidade: 4, seed: 7 })) as unknown[]).length, 4);
  assert.ok(php('cpf', { quantidade: 0 }).endsWith('return [];\n'));
  assert.deepEqual(lerPhp(php('cpf', { quantidade: 0 })), []);
});

test('o endereço continua aninhado como array associativo', () => {
  const [p] = lerPhp(php('pessoa', { seed: 42 })) as Record<string, unknown>[];
  assert.deepEqual(p?.endereco, { ...pessoa({ seed: 42 }).endereco, complemento: null });
  assert.ok(php('pessoa', { seed: 42 }).includes("        'endereco' => [\n            'logradouro' => "));
});

test('os dados lidos de volta são os mesmos gerados, só com complemento null quando falta', () => {
  const esperado = (JSON.parse(json('pessoa', { quantidade: 30, seed: 9 })) as { endereco: Record<string, unknown> }[]).map(
    (p) => {
      const { logradouro, numero, complemento = null, bairro, cidade, estado, cep } = p.endereco;
      return { ...p, endereco: { logradouro, numero, complemento, bairro, cidade, estado, cep } };
    },
  );
  assert.deepEqual(lerPhp(php('pessoa', { quantidade: 30, seed: 9 })), esperado);
});

test('complemento ausente vira null e o campo continua lá, com ou sem valor', () => {
  const lista = lerPhp(php('endereco', { quantidade: 40, seed: 3 })) as Record<string, unknown>[];
  assert.ok(lista.every((e) => 'complemento' in e));
  assert.ok(lista.some((e) => e.complemento === null));
  assert.ok(lista.some((e) => typeof e.complemento === 'string'), 'esperava algum endereço com complemento');
  assert.deepEqual(
    lista.map((e) => Object.keys(e).join()),
    lista.map(() => 'logradouro,numero,complemento,bairro,cidade,estado,cep'),
  );
  assert.ok(php('endereco', { seed: 3 }).includes("'complemento' =>"));
});

test('strings usam aspas simples e escapam aspa simples e barra invertida', () => {
  assert.equal(stringPhp("Sant'Ana d'Ávila"), "'Sant\\'Ana d\\'Ávila'");
  assert.equal(stringPhp('a\\b'), "'a\\\\b'");
  assert.equal(stringPhp("\\'"), "'\\\\\\''");
  assert.equal(stringPhp('$nome {$x} "aspas"'), "'$nome {$x} \"aspas\"'");
  assert.equal(stringPhp('linha 1\nlinha 2'), "'linha 1\nlinha 2'");
  assert.equal(stringPhp(''), "''");
  for (const texto of ["Sant'Ana", 'a\\b', "\\'", '\\\\', "'''", 'ação ✓ 日本']) {
    assert.equal(lerPhp(`<?php\n\ndeclare(strict_types=1);\n\nreturn ${stringPhp(texto)};\n`), texto);
  }
});

test('opções do gerador chegam ao PHP', () => {
  const lista = lerPhp(php('pessoa', { quantidade: 5, seed: 1, estado: 'BA', cidade: 'Salvador', formatado: false })) as {
    cpf: string;
    endereco: { cidade: string; estado: string };
  }[];
  for (const p of lista) {
    assert.equal(p.endereco.cidade, 'Salvador');
    assert.equal(p.endereco.estado, 'BA');
    assert.match(p.cpf, /^\d{11}$/);
  }
});

test('mesma seed, mesmo PHP, e a saída dos geradores não muda', () => {
  assert.equal(php('pessoa', { quantidade: 5, seed: 'abc' }), php('pessoa', { quantidade: 5, seed: 'abc' }));
  assert.notEqual(php('pessoa', { seed: 1 }), php('pessoa', { seed: 2 }));
  const antes = json('endereco', { quantidade: 3, seed: 3 });
  php('endereco', { quantidade: 3, seed: 3 });
  assert.equal(json('endereco', { quantidade: 3, seed: 3 }), antes);
  assert.deepEqual(endereco({ seed: 3 }), JSON.parse(json('endereco', { seed: 3 })));
});

test('CLI --php imprime o mesmo que a biblioteca', () => {
  assert.equal(executar(['pessoa', '-n', '3', '-s', '42', '--php']), php('pessoa', { quantidade: 3, seed: 42 }));
  assert.equal(executar(['cpf', '-s', '1', '--php']), php('cpf', { seed: 1 }));
  assert.equal(
    executar(['endereco', '-e', 'BA', '-c', 'Salvador', '-s', '1', '--php']),
    php('endereco', { estado: 'BA', cidade: 'Salvador', seed: 1 }),
  );
});

test('CLI --php tem erros claros em português', () => {
  assert.throws(() => executar(['cpf', '--php', '--sql']), /--sql e --php não podem ser usados juntos/);
  assert.throws(() => executar(['cpf', '--php', '--json']), /--php e --json não podem ser usados juntos/);
  assert.throws(() => executar(['cpf', '--php', '--tabela', 'x']), /só valem junto com --sql/);
  assert.throws(() => executar(['cpf', '--php', '--dialeto', 'mysql']), /só valem junto com --sql/);
});
