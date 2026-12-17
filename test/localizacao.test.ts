import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cep, DADOS_ESTADOS, endereco, ESTADOS, pessoa } from '../src/index.ts';
import type { Estado } from '../src/index.ts';

const prefixo = (valor: string) => Number(valor.slice(0, 5));

test('cep tem o formato 12345-678 e 8 dígitos sem formato', () => {
  for (const valor of cep({ quantidade: 200, seed: 1 })) assert.match(valor, /^\d{5}-\d{3}$/);
  assert.match(cep({ formatado: false, seed: 1 }), /^\d{8}$/);
});

test('cep cai dentro da faixa do estado pedido', () => {
  for (const uf of ESTADOS) {
    const [inicio, fim] = DADOS_ESTADOS[uf].cep;
    for (const valor of cep({ estado: uf, quantidade: 40, seed: uf })) {
      const p = prefixo(valor);
      assert.ok(p >= inicio && p <= fim, `${uf} ${valor}`);
    }
  }
});

test('estado em minúsculas funciona e estado inválido dá erro claro', () => {
  assert.equal(endereco({ estado: 'ba', seed: 1 }).estado, 'BA');
  assert.throws(() => endereco({ estado: 'XX' as Estado }), /estado desconhecido/);
});

test('endereco combina estado, cidade e CEP', () => {
  for (const uf of ESTADOS) {
    const dados = DADOS_ESTADOS[uf];
    for (const e of endereco({ estado: uf, quantidade: 40, seed: `end-${uf}` })) {
      assert.equal(e.estado, uf);
      const cidade = dados.cidades.find((c) => c.nome === e.cidade);
      assert.ok(cidade, `${e.cidade} não existe em ${uf}`);
      const [inicio, fim] = cidade.cep ?? dados.cep;
      assert.ok(prefixo(e.cep) >= inicio && prefixo(e.cep) <= fim, `${e.cidade} ${e.cep}`);
      if (cidade.bairros) assert.ok(cidade.bairros.includes(e.bairro));
      assert.match(e.numero, /^(\d{1,4}|s\/n)$/);
      assert.ok(e.logradouro.length > 3 && e.bairro.length > 0);
    }
  }
});

test('endereco aceita cidade, ignorando acento e maiúsculas', () => {
  const lista = endereco({ estado: 'BA', cidade: 'salvador', quantidade: 20, seed: 2 });
  assert.ok(lista.every((e) => e.cidade === 'Salvador'));
  const bairros = new Set(lista.map((e) => e.bairro));
  assert.ok(!bairros.has('Centro') || bairros.size > 1);
  assert.equal(endereco({ estado: 'BA', cidade: 'Ilheus', seed: 2 }).cidade, 'Ilhéus');
  assert.throws(() => endereco({ estado: 'BA', cidade: 'Atlântida' }), /não existe/);
});

test('pessoa tem tudo do mesmo estado', () => {
  for (const p of pessoa({ estado: 'BA', quantidade: 50, seed: 'p' })) {
    assert.equal(p.endereco.estado, 'BA');
    assert.equal(p.cpf![10], '5'); // 9º dígito, região fiscal da Bahia
    assert.match(p.telefone, /^\((71|73|74|75|77)\) 9/);
    assert.match(p.nascimento, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(p.email, /@example\.(com|org|net)$/);
    assert.ok(['f', 'm'].includes(p.sexo));
  }
});
