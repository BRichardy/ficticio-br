import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codigoPostal, documento, endereco, listarPaises, nome, pessoa, telefone } from '../src/index.ts';
import { executar } from '../src/cli.ts';
import { APELIDOS, NOMES_FEMININOS, NOMES_MASCULINOS } from '../src/paises/pt/data/nomes.ts';
import { ARRUAMENTOS, COMPLEMENTOS } from '../src/paises/pt/data/logradouros.ts';
import { DISTRITOS } from '../src/paises/pt/data/distritos.ts';
import { nifValido } from '../src/paises/pt/geradores/nif.ts';

test('Portugal aparece na lista de países', () => {
  assert.deepEqual(listarPaises().find((p) => p.codigo === 'PT'), { codigo: 'PT', nome: 'Portugal' });
});

test('nifValido aceita um NIF conhecido e recusa dígito errado', () => {
  assert.equal(nifValido('123456789'), true);
  assert.equal(nifValido('123 456 789'), true);
  assert.equal(nifValido('123456788'), false);
  assert.equal(nifValido('12345678'), false);
});

test('NIF de pessoa tem 9 dígitos, começa por 1, 2 ou 3 e passa no dígito de controlo', () => {
  for (const nif of documento({ pais: 'PT', quantidade: 500, seed: 'nif' })) {
    assert.match(nif, /^[123]\d{2} \d{3} \d{3}$/);
    assert.ok(nifValido(nif), nif);
  }
  assert.match(documento({ pais: 'PT', formatado: false, seed: 1 }), /^[123]\d{8}$/);
});

test('NIPC começa por 5 e passa no dígito de controlo', () => {
  for (const nipc of documento({ pais: 'PT', tipo: 'nipc', quantidade: 500, seed: 'nipc' })) {
    assert.match(nipc, /^5\d{2} \d{3} \d{3}$/);
    assert.ok(nifValido(nipc), nipc);
  }
});

test('telemóvel e telefone fixo têm 9 dígitos no formato português', () => {
  for (const t of telefone({ pais: 'PT', quantidade: 200, seed: 1 })) assert.match(t, /^9[1236]\d \d{3} \d{3}$/);
  for (const t of telefone({ pais: 'PT', tipo: 'fixo', quantidade: 200, seed: 2 })) assert.match(t, /^2\d{2} \d{3} \d{3}$/);
  for (const t of telefone({ pais: 'PT', tipo: 'fixo', estado: 'Lisboa', quantidade: 50, formatado: false, seed: 3 })) {
    assert.match(t, /^21[2-9]\d{6}$/);
  }
  for (const t of telefone({ pais: 'PT', tipo: 'fixo', estado: '06', quantidade: 50, formatado: false, seed: 4 })) {
    assert.match(t, /^239[2-9]\d{5}$/);
  }
});

test('código postal tem o formato 0000-000 e fica na faixa do distrito', () => {
  for (const cp of codigoPostal({ pais: 'PT', quantidade: 200, seed: 1 })) assert.match(cp, /^\d{4}-\d{3}$/);
  for (const cp of codigoPostal({ pais: 'PT', estado: 'Lisboa', quantidade: 100, seed: 2 })) {
    const cp4 = Number(cp.slice(0, 4));
    assert.ok((cp4 >= 1000 && cp4 <= 1999) || (cp4 >= 2700 && cp4 <= 2784), cp);
  }
  assert.match(codigoPostal({ pais: 'PT', formatado: false, seed: 3 }), /^\d{7}$/);
});

test('distritos: 20 regiões, códigos ISO únicos e faixas válidas', () => {
  assert.equal(DISTRITOS.length, 20);
  assert.equal(new Set(DISTRITOS.map((d) => d.codigo)).size, 20);
  for (const d of DISTRITOS) {
    assert.ok(d.localidades.length >= 1, d.nome);
    assert.ok(d.indicativos.length >= 1 && d.indicativos.every((i) => String(i).startsWith('2')), d.nome);
    const nomes = d.localidades.map((l) => l.nome);
    assert.equal(new Set(nomes).size, nomes.length, `localidade repetida em ${d.nome}`);
    for (const l of d.localidades) {
      assert.ok(l.cp4[0] >= 1000 && l.cp4[1] <= 9999 && l.cp4[0] <= l.cp4[1], l.nome);
    }
  }
});

test('endereço combina localidade, freguesia, distrito e código postal', () => {
  for (const d of DISTRITOS) {
    for (const e of endereco({ pais: 'PT', estado: d.nome, quantidade: 20, seed: `pt-${d.codigo}` })) {
      assert.equal(e.estado, d.nome);
      const l = d.localidades.find((x) => x.nome === e.cidade);
      assert.ok(l, `${e.cidade} fora de ${d.nome}`);
      const cp4 = Number(e.cep.slice(0, 4));
      assert.ok(cp4 >= l.cp4[0] && cp4 <= l.cp4[1], `${e.cep} fora de ${l.nome}`);
      assert.ok(l.freguesias ? l.freguesias.includes(e.bairro) : e.bairro === l.nome);
    }
  }
  assert.equal(endereco({ pais: 'PT', estado: 'PT-13', seed: 1 }).estado, 'Porto');
  assert.equal(endereco({ pais: 'PT', estado: 'evora', seed: 1 }).estado, 'Évora');
  assert.equal(endereco({ pais: 'PT', cidade: 'funchal', seed: 1 }).estado, 'Madeira');
  assert.throws(() => endereco({ pais: 'PT', estado: 'XX' }), /distrito desconhecido/);
  assert.throws(() => endereco({ pais: 'PT', cidade: 'Atlântida' }), /não existe nos dados de Portugal/);
});

test('pessoa portuguesa tem nif, a mesma seed dá o mesmo resultado', () => {
  const p = pessoa({ pais: 'PT', seed: 9, estado: 'Faro' }) as unknown as Record<string, unknown>;
  assert.ok(nifValido(String(p.nif)));
  assert.equal('cpf' in p, false);
  assert.equal((p.endereco as { estado: string }).estado, 'Faro');
  assert.deepEqual(pessoa({ pais: 'PT', seed: 9, quantidade: 5 }), pessoa({ pais: 'PT', seed: 9, quantidade: 5 }));
  assert.equal(nome({ pais: 'PT', seed: 3 }).split(' ').length, 3);
  assert.equal(nome({ pais: 'PT', completo: false, seed: 3 }).includes(' '), false);
});

test('CLI gera dados de Portugal', () => {
  assert.match(executar(['documento', '--pais', 'pt', '-s', '1']), /\d{3} \d{3} \d{3}/);
  assert.match(executar(['--ajuda']), /PT \(Portugal\)/);
});

test('listas de Portugal não têm repetição', () => {
  for (const lista of [NOMES_FEMININOS, NOMES_MASCULINOS, APELIDOS, ARRUAMENTOS, COMPLEMENTOS]) {
    assert.equal(new Set(lista).size, lista.length);
  }
});
