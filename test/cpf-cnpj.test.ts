import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cnpj, cnpjValido, cpf, cpfValido } from '../src/index.ts';

test('cpf gera dígitos verificadores válidos (1000 amostras)', () => {
  for (const valor of cpf({ quantidade: 1000, seed: 'cpf' })) {
    assert.match(valor, /^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
    assert.ok(cpfValido(valor), `CPF inválido ${valor}`);
  }
});

test('cpf sem formato tem 11 dígitos', () => {
  const valor = cpf({ formatado: false, seed: 1 });
  assert.match(valor, /^\d{11}$/);
  assert.ok(cpfValido(valor));
});

test('cpfValido recusa casos conhecidos', () => {
  assert.equal(cpfValido('529.982.247-25'), true); // exemplo clássico de documentação
  assert.equal(cpfValido('529.982.247-24'), false);
  assert.equal(cpfValido('111.111.111-11'), false);
  assert.equal(cpfValido('123'), false);
});

test('cpf com estado usa a região fiscal certa no 9º dígito', () => {
  const regioes = { BA: 5, SP: 8, RS: 0, MG: 6, RJ: 7, CE: 3, PE: 4, PA: 2, GO: 1, PR: 9 } as const;
  for (const [uf, regiao] of Object.entries(regioes)) {
    for (const valor of cpf({ estado: uf as 'BA', quantidade: 20, formatado: false, seed: uf })) {
      assert.equal(Number(valor[8]), regiao, `${uf} ${valor}`);
      assert.ok(cpfValido(valor));
    }
  }
});

test('cnpj gera dígitos verificadores válidos (1000 amostras)', () => {
  for (const valor of cnpj({ quantidade: 1000, seed: 'cnpj' })) {
    assert.match(valor, /^\d{2}\.\d{3}\.\d{3}\/0001-\d{2}$/);
    assert.ok(cnpjValido(valor), `CNPJ inválido ${valor}`);
  }
});

test('cnpj sem formato tem 14 dígitos', () => {
  const valor = cnpj({ formatado: false, seed: 1 });
  assert.match(valor, /^\d{14}$/);
  assert.ok(cnpjValido(valor));
});

test('cnpjValido recusa casos conhecidos', () => {
  assert.equal(cnpjValido('11.222.333/0001-81'), true); // exemplo clássico de documentação
  assert.equal(cnpjValido('11.222.333/0001-82'), false);
  assert.equal(cnpjValido('00.000.000/0000-00'), false);
});
