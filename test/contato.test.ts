import assert from 'node:assert/strict';
import { test } from 'node:test';
import { celular, DADOS_ESTADOS, email, nome, telefone } from '../src/index.ts';
import type { Estado } from '../src/index.ts';

test('celular tem DDD, 9 na frente e 9 dígitos', () => {
  for (const valor of celular({ quantidade: 200, seed: 3 })) {
    assert.match(valor, /^\(\d{2}\) 9[6-9]\d{3}-\d{4}$/);
  }
  assert.match(celular({ formatado: false, seed: 3 }), /^\d{2}9[6-9]\d{7}$/);
});

test('telefone fixo tem 8 dígitos começando entre 2 e 5', () => {
  for (const valor of telefone({ tipo: 'fixo', quantidade: 200, seed: 4 })) {
    assert.match(valor, /^\(\d{2}\) [2-5]\d{3}-\d{4}$/);
  }
});

test('o DDD pertence ao estado pedido', () => {
  for (const [uf, dados] of Object.entries(DADOS_ESTADOS)) {
    for (const valor of telefone({ estado: uf as Estado, quantidade: 30, formatado: false, seed: uf })) {
      assert.ok(dados.ddds.includes(Number(valor.slice(0, 2))), `${uf} ${valor}`);
    }
  }
});

test('email usa só domínios de exemplo e parte do nome', () => {
  const valor = email({ nome: 'João Pedro Conceição Ávila', seed: 5 });
  assert.match(valor, /^joao(\.|_)?avila\d{0,2}@example\.(com|org|net)$/);
  for (const v of email({ quantidade: 100, seed: 6 })) {
    assert.match(v, /^[a-z]+([._][a-z]+|[a-z]*)\d{0,2}@example\.(com|org|net)$/);
  }
});

test('nome respeita sexo e completo', () => {
  assert.equal(nome({ completo: false, seed: 1 }).includes(' '), false);
  assert.equal(nome({ sexo: 'f', seed: 7 }).split(' ').length, 3);
  const mesmo = nome({ sexo: 'f', completo: false, quantidade: 50, seed: 8 });
  assert.ok(mesmo.every((n) => /^[A-ZÀ-Ú]/.test(n)));
});
