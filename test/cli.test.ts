import assert from 'node:assert/strict';
import { test } from 'node:test';
import { executar } from '../src/cli.ts';
import { cpfValido, pessoa } from '../src/index.ts';

test('cpf imprime um CPF válido por linha', () => {
  const linhas = executar(['cpf', '--quantidade', '3', '--seed', '1']).trim().split('\n');
  assert.equal(linhas.length, 3);
  assert.ok(linhas.every(cpfValido));
});

test('pessoa imprime JSON igual ao da biblioteca', () => {
  const saida = JSON.parse(executar(['pessoa', '--quantidade', '3', '--seed', '42']));
  assert.deepEqual(saida, pessoa({ quantidade: 3, seed: 42 }));
});

test('opções de estado, cidade e formato chegam ao gerador', () => {
  const e = JSON.parse(executar(['endereco', '-e', 'BA', '-c', 'Salvador', '--sem-formato', '-s', '1']));
  assert.equal(e.cidade, 'Salvador');
  assert.match(e.cep, /^\d{8}$/);
});

test('erros têm mensagem clara', () => {
  assert.throws(() => executar(['banana']), /tipo desconhecido/);
  assert.throws(() => executar(['cpf', '--quantidade', 'x']), /quantidade/);
  assert.throws(() => executar(['nome', '--sexo', 'z']), /sexo/);
});

test('sem argumentos mostra a ajuda', () => {
  assert.match(executar([]), /Uso/);
});
