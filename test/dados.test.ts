import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DADOS_ESTADOS, ESTADOS } from '../src/index.ts';
import { LOGRADOUROS, BAIRROS_GENERICOS } from '../src/paises/br/data/logradouros.ts';
import { NOMES_FEMININOS, NOMES_MASCULINOS, SOBRENOMES } from '../src/paises/br/data/nomes.ts';

test('os 27 estados existem, com a chave igual à sigla', () => {
  assert.equal(ESTADOS.length, 27);
  for (const uf of ESTADOS) assert.equal(DADOS_ESTADOS[uf].uf, uf);
});

test('cada estado tem nome, DDDs, faixa de CEP e pelo menos 3 cidades', () => {
  for (const uf of ESTADOS) {
    const d = DADOS_ESTADOS[uf];
    assert.ok(d.nome.length > 2, uf);
    assert.ok(d.ddds.length > 0 && d.ddds.every((x) => x >= 11 && x <= 99), uf);
    assert.ok(d.cep[0] < d.cep[1], uf);
    assert.ok(d.cidades.length >= 3, uf);
    const nomes = d.cidades.map((c) => c.nome);
    assert.equal(new Set(nomes).size, nomes.length, `cidade repetida em ${uf}`);
  }
});

test('a faixa de cada cidade fica dentro da faixa do estado', () => {
  for (const uf of ESTADOS) {
    const d = DADOS_ESTADOS[uf];
    for (const c of d.cidades) {
      if (!c.cep) continue;
      assert.ok(c.cep[0] <= c.cep[1], `${c.nome}`);
      assert.ok(c.cep[0] >= d.cep[0] && c.cep[1] <= d.cep[1], `${c.nome} fora de ${uf}`);
    }
  }
});

test('Bahia tem dados mais ricos', () => {
  const ba = DADOS_ESTADOS.BA;
  assert.ok(ba.cidades.length >= 10);
  const salvador = ba.cidades.find((c) => c.nome === 'Salvador');
  assert.ok(salvador?.bairros && salvador.bairros.length >= 25);
  assert.ok(salvador?.ruas && salvador.ruas.length >= 8);
});

test('listas de nomes e ruas não têm repetição', () => {
  for (const lista of [NOMES_FEMININOS, NOMES_MASCULINOS, SOBRENOMES, LOGRADOUROS, BAIRROS_GENERICOS]) {
    assert.equal(new Set(lista).size, lista.length);
  }
});
