import assert from 'node:assert/strict';
import { test } from 'node:test';
import { executar } from '../src/cli.ts';
import { cnpj, cnpjValido, documento, empresa } from '../src/index.ts';

test('cnpjValido aceita o exemplo oficial da Receita, com e sem máscara', () => {
  assert.equal(cnpjValido('12.ABC.345/01DE-35'), true);
  assert.equal(cnpjValido('12ABC34501DE35'), true);
});

test('cnpjValido continua aceitando o CNPJ só com números', () => {
  assert.equal(cnpjValido('11.222.333/0001-81'), true);
  assert.equal(cnpjValido('11222333000181'), true);
});

test('cnpjValido recusa dígitos verificadores errados nos dois formatos', () => {
  assert.equal(cnpjValido('12.ABC.345/01DE-36'), false);
  assert.equal(cnpjValido('12ABC34501DE34'), false);
  assert.equal(cnpjValido('11.222.333/0001-82'), false);
});

test('cnpjValido recusa letras nos dígitos verificadores, minúsculas e dígitos repetidos', () => {
  assert.equal(cnpjValido('12.ABC.345/01DE-3A'), false);
  assert.equal(cnpjValido('12.abc.345/01de-35'), false);
  assert.equal(cnpjValido('00.000.000/0000-00'), false);
  assert.equal(cnpjValido('12.ABC.345/01DE-3'), false);
});

test('cnpj alfanumérico gera letras na raiz e dígitos válidos (1000 amostras)', () => {
  for (const valor of cnpj({ alfanumerico: true, quantidade: 1000, seed: 'alfa' })) {
    assert.match(valor, /^[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}\/0001-\d{2}$/);
    assert.match(valor, /[A-Z]/);
    assert.ok(cnpjValido(valor), 'CNPJ inválido ' + valor);
  }
});

test('cnpj alfanumérico sem formato tem 14 posições', () => {
  const valor = cnpj({ alfanumerico: true, formatado: false, seed: 1 });
  assert.match(valor, /^[0-9A-Z]{8}0001\d{2}$/);
  assert.ok(cnpjValido(valor));
});

test('cnpj alfanumérico repete com a mesma seed e o padrão continua só com números', () => {
  const a = cnpj({ alfanumerico: true, quantidade: 20, seed: 42 });
  const b = cnpj({ alfanumerico: true, quantidade: 20, seed: 42 });
  assert.deepEqual(a, b);
  assert.deepEqual(cnpj({ alfanumerico: false, seed: 42 }), cnpj({ seed: 42 }));
  assert.match(cnpj({ seed: 42 }), /^\d{2}\.\d{3}\.\d{3}\/0001-\d{2}$/);
});

test('documento gera CNPJ alfanumérico e recusa a opção em outros documentos', () => {
  const valor = documento({ tipo: 'cnpj', alfanumerico: true, seed: 7 });
  assert.match(valor, /[A-Z]/);
  assert.ok(cnpjValido(valor));
  assert.throws(() => documento({ tipo: 'cpf', alfanumerico: true }), /alfanumerico só vale para o CNPJ/);
  assert.throws(() => documento({ pais: 'PT', alfanumerico: true }), /alfanumerico só vale para o CNPJ/);
});

test('empresa com alfanumerico gera CNPJ com letras, formatado ou não', () => {
  const e = empresa({ alfanumerico: true, seed: 7 });
  assert.match(e.cnpj, /^[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}\/0001-\d{2}$/);
  assert.match(e.cnpj, /[A-Z]/);
  assert.ok(cnpjValido(e.cnpj));
  const semFormato = empresa({ alfanumerico: true, formatado: false, seed: 7 });
  assert.equal(semFormato.cnpj, e.cnpj.replace(/[.\-/]/g, ''));
  // O resto da empresa não muda por causa da opção.
  assert.equal(e.razaoSocial, empresa({ seed: 7 }).razaoSocial);
  assert.match(empresa({ seed: 7 }).cnpj, /^\d{2}\.\d{3}\.\d{3}\/0001-\d{2}$/);
});

test('CLI --alfanumerico gera CNPJ com letras para cnpj, empresa e documento', () => {
  const linhas = executar(['cnpj', '--alfanumerico', '--quantidade', '5', '--seed', '3']).trim().split('\n');
  assert.equal(linhas.length, 5);
  assert.ok(linhas.every((v) => /[A-Z]/.test(v) && cnpjValido(v)));
  assert.equal(linhas[0], cnpj({ alfanumerico: true, seed: '3' }));

  const e = JSON.parse(executar(['empresa', '--alfanumerico', '--seed', '3']));
  assert.match(e.cnpj, /[A-Z]/);
  assert.ok(cnpjValido(e.cnpj));

  const d = executar(['documento', '--tipo', 'cnpj', '--alfanumerico', '--seed', '3']).trim();
  assert.ok(/[A-Z]/.test(d) && cnpjValido(d));
});

test('CLI --alfanumerico dá erro claro fora do CNPJ', () => {
  assert.throws(() => executar(['cpf', '--alfanumerico']), /--alfanumerico só vale/);
  assert.throws(() => executar(['documento', '--alfanumerico']), /--alfanumerico só vale/);
  assert.throws(() => executar(['pessoa', '--pais', 'MX', '--alfanumerico']), /--alfanumerico só vale/);
});
