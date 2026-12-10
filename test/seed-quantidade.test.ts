import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cpf, gerador, json, pessoa } from '../src/index.ts';

test('mesma seed, mesma saída', () => {
  assert.deepEqual(pessoa({ seed: 42 }), pessoa({ seed: 42 }));
  assert.equal(cpf({ seed: 'abc' }), cpf({ seed: 'abc' }));
  assert.deepEqual(pessoa({ seed: 42, quantidade: 5 }), pessoa({ seed: 42, quantidade: 5 }));
});

test('seeds diferentes dão saídas diferentes', () => {
  assert.notDeepEqual(pessoa({ seed: 1 }), pessoa({ seed: 2 }));
});

test('seed 42 e "42" são a mesma seed', () => {
  assert.deepEqual(pessoa({ seed: 42 }), pessoa({ seed: '42' }));
});

test('sem seed a saída varia', () => {
  assert.equal(new Set(cpf({ quantidade: 20 })).size, 20);
});

test('quantidade devolve lista do tamanho pedido', () => {
  assert.equal(cpf({ quantidade: 0 }).length, 0);
  assert.equal(cpf({ quantidade: 7 }).length, 7);
  assert.throws(() => cpf({ quantidade: -1 }), /quantidade/);
  assert.throws(() => cpf({ quantidade: 1.5 }), /quantidade/);
});

test('gerador com seed divide a mesma sequência e repete', () => {
  const a = gerador({ seed: 7 });
  const b = gerador({ seed: 7 });
  assert.deepEqual([a.nome(), a.cpf(), a.cep()], [b.nome(), b.cpf(), b.cep()]);
  assert.notEqual(a.cpf(), a.cpf());
});

test('json devolve texto que o JSON.parse entende', () => {
  const lista = JSON.parse(json('pessoa', { quantidade: 3, seed: 42 }));
  assert.equal(lista.length, 3);
  assert.deepEqual(lista, pessoa({ quantidade: 3, seed: 42 }));
  assert.equal(JSON.parse(json('cpf', { seed: 1 })), cpf({ seed: 1 }));
});
