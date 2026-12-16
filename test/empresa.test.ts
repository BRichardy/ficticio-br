import assert from 'node:assert/strict';
import { test } from 'node:test';
import { executar } from '../src/cli.ts';
import {
  CNAES,
  cnpjValido,
  cpfValido,
  empresa,
  gerador,
  inscricaoEstadualValida,
  json,
  UFS_COM_IE_VALIDADA,
  ESTADOS,
} from '../src/index.ts';
import type { Empresa } from '../src/index.ts';

const CAMPOS = [
  'razaoSocial',
  'nomeFantasia',
  'cnpj',
  'inscricaoEstadual',
  'cnaePrincipal',
  'naturezaJuridica',
  'porte',
  'dataAbertura',
  'email',
  'site',
  'telefone',
  'endereco',
];

test('empresa tem todos os campos, na ordem certa', () => {
  const e = empresa({ seed: 42 });
  assert.deepEqual(Object.keys(e), CAMPOS);
  assert.ok(e.razaoSocial.length > 0 && e.nomeFantasia.length > 0);
  assert.match(e.dataAbertura, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(Object.keys(e.cnaePrincipal), ['codigo', 'descricao']);
  assert.deepEqual(Object.keys(e.naturezaJuridica), ['codigo', 'descricao']);
  assert.deepEqual(Object.keys(e.endereco).filter((k) => k !== 'complemento'), [
    'logradouro',
    'numero',
    'bairro',
    'cidade',
    'estado',
    'cep',
  ]);
});

test('CNPJ e inscrição estadual da empresa são válidos em muitas amostras', () => {
  const lista = empresa({ quantidade: 2000, seed: 'empresas' });
  for (const e of lista) {
    assert.ok(cnpjValido(e.cnpj), e.cnpj);
    assert.match(e.cnpj, /^\d{2}\.\d{3}\.\d{3}\/0001-\d{2}$/);
    assert.ok(inscricaoEstadualValida(e.inscricaoEstadual, e.endereco.estado as never), `${e.endereco.estado} ${e.inscricaoEstadual}`);
  }
  assert.match(empresa({ seed: 1, formatado: false }).cnpj, /^\d{14}$/);
});

test('a inscrição estadual é válida nas 27 UFs, com os exemplos do SINTEGRA', () => {
  assert.equal(UFS_COM_IE_VALIDADA.length, 27);
  assert.deepEqual([...UFS_COM_IE_VALIDADA].sort(), [...ESTADOS].sort());
  const exemplos: Record<string, string[]> = {
    AC: ['01.004.823/001-12'],
    AP: ['030123459'],
    BA: ['12345663', '61234557', '100000306'],
    CE: ['060000015'],
    DF: ['0730000100109'],
    ES: ['999999990'],
    GO: ['10.987.654-7'],
    MA: ['120000385'],
    MT: ['0013000001-9'],
    MG: ['062.307.904/0081'],
    PA: ['159999995', '750000023'],
    PB: ['060000015'],
    PR: ['123.45678-50'],
    PE: ['0321418-40'],
    PI: ['012345679'],
    RJ: ['99.999.99-3'],
    RN: ['20.040.040-1', '20.0.040.040-0'],
    RS: ['224/3658792'],
    RO: ['0000000062521-3'],
    RR: ['24006628-1', '24006153-6', '24001340-7'],
    SC: ['251.040.852'],
    SP: ['110.042.490.114'],
    SE: ['27123456-3'],
    TO: ['29010227836'],
  };
  for (const [uf, lista] of Object.entries(exemplos)) {
    for (const ie of lista) assert.ok(inscricaoEstadualValida(ie, uf as never), `${uf} ${ie}`);
    // Trocar o último dígito estraga o número.
    for (const ie of lista) {
      const ultimo = Number(ie.at(-1));
      const alterado = ie.slice(0, -1) + String((ultimo + 1) % 10);
      assert.equal(inscricaoEstadualValida(alterado, uf as never), false, `${uf} ${alterado}`);
    }
  }
  for (const uf of ESTADOS) {
    for (const e of empresa({ quantidade: 50, seed: uf, estado: uf })) {
      assert.equal(e.endereco.estado, uf);
      assert.ok(inscricaoEstadualValida(e.inscricaoEstadual, uf), `${uf} ${e.inscricaoEstadual}`);
    }
  }
  assert.equal(inscricaoEstadualValida('ISENTO', 'SP'), false);
  assert.equal(inscricaoEstadualValida('', 'BA'), false);
  assert.equal(inscricaoEstadualValida('123', 'XX' as never), false);
});

test('mesma seed, mesma empresa', () => {
  assert.deepEqual(empresa({ quantidade: 5, seed: 42 }), empresa({ quantidade: 5, seed: 42 }));
  assert.deepEqual(empresa({ seed: 'abc', socios: true }), empresa({ seed: 'abc', socios: true }));
  assert.notDeepEqual(empresa({ seed: 1 }), empresa({ seed: 2 }));
  assert.equal(empresa({ quantidade: 0 }).length, 0);
  assert.equal(empresa({ quantidade: 4, seed: 1 }).length, 4);
  const g = gerador({ seed: 9 });
  const h = gerador({ seed: 9 });
  assert.deepEqual(g.empresa(), h.empresa());
});

test('porte, razão social e natureza jurídica combinam', () => {
  for (const e of empresa({ quantidade: 500, seed: 3 })) {
    assert.ok(['MEI', 'ME', 'EPP', 'DEMAIS'].includes(e.porte));
    if (e.porte === 'MEI') {
      assert.equal(e.naturezaJuridica.codigo, '213-5');
      assert.ok(e.dataAbertura >= '2009-01-01');
    }
    if (e.razaoSocial.endsWith(' Ltda')) assert.equal(e.naturezaJuridica.codigo, '206-2');
    if (e.razaoSocial.endsWith(' S/A')) {
      assert.ok(['204-6', '205-4'].includes(e.naturezaJuridica.codigo));
      assert.equal(e.porte, 'DEMAIS');
    }
    assert.ok(!/EIRELI/i.test(e.razaoSocial));
  }
  const portes = new Set(empresa({ quantidade: 300, seed: 8 }).map((e) => e.porte));
  assert.deepEqual([...portes].sort(), ['DEMAIS', 'EPP', 'ME', 'MEI']);
  for (const porte of ['MEI', 'ME', 'EPP', 'DEMAIS'] as const) {
    assert.ok(empresa({ quantidade: 20, seed: 2, porte }).every((e) => e.porte === porte));
  }
  assert.throws(() => empresa({ porte: 'EIRELI' as never }), /porte desconhecido/);
});

test('e-mail e site usam só domínios de exemplo', () => {
  for (const e of empresa({ quantidade: 300, seed: 4 })) {
    assert.match(e.email, /^[a-z]+@[a-z0-9]+\.example\.(com|org|net)$/);
    assert.match(e.site, /^https:\/\/www\.[a-z0-9]+\.example\.(com|org|net)$/);
  }
});

test('CNAE principal vem da lista curada, com código no formato oficial', () => {
  assert.ok(CNAES.length >= 40);
  assert.equal(new Set(CNAES.map((c) => c.codigo)).size, CNAES.length);
  for (const c of CNAES) assert.match(c.codigo, /^\d{4}-\d\/\d{2}$/);
  const codigos = new Set(CNAES.map((c) => c.codigo));
  assert.ok(empresa({ quantidade: 200, seed: 5 }).every((e) => codigos.has(e.cnaePrincipal.codigo)));
});

test('estado e cidade limitam a empresa', () => {
  for (const e of empresa({ quantidade: 30, seed: 6, estado: 'BA', cidade: 'Salvador' })) {
    assert.equal(e.endereco.cidade, 'Salvador');
    assert.equal(e.endereco.estado, 'BA');
  }
  assert.throws(() => empresa({ pais: 'PT' }), /empresa só existe no Brasil/);
  assert.throws(() => empresa({ estado: 'XX' }), /estado desconhecido/);
});

test('sócios são opcionais e usam pessoas com CPF válido', () => {
  assert.equal('socios' in empresa({ seed: 1 }), false);
  assert.equal('socios' in empresa({ seed: 1, socios: false }), false);
  assert.equal('socios' in empresa({ seed: 1, socios: 0 }), false);
  const comSocios = empresa({ quantidade: 200, seed: 1, socios: true });
  const tamanhos = new Set<number>();
  for (const e of comSocios) {
    assert.ok(e.socios && e.socios.length >= 1);
    if (e.porte === 'MEI') assert.equal(e.socios?.length, 1);
    else tamanhos.add(e.socios!.length);
    for (const s of e.socios!) {
      assert.deepEqual(Object.keys(s), ['nome', 'cpf', 'qualificacao']);
      assert.ok(cpfValido(s.cpf), s.cpf);
    }
  }
  assert.deepEqual([...tamanhos].sort(), [1, 2, 3]);
  assert.ok(empresa({ quantidade: 20, seed: 1, socios: 4, porte: 'ME' }).every((e) => e.socios?.length === 4));
  assert.throws(() => empresa({ socios: -1 }), /socios/);
  assert.throws(() => empresa({ socios: 1.5 }), /socios/);
});

test('CLI gera empresa em JSON igual ao da biblioteca', () => {
  assert.deepEqual(JSON.parse(executar(['empresa', '-n', '3', '-s', '42'])), empresa({ quantidade: 3, seed: 42 }));
  const e = JSON.parse(executar(['empresa', '-s', '1', '--porte', 'mei', '--socios'])) as Empresa;
  assert.equal(e.porte, 'MEI');
  assert.equal(e.socios?.length, 1);
  const dois = JSON.parse(executar(['empresa', '-s', '1', '--socios', '2', '--porte', 'ME'])) as Empresa;
  assert.equal(dois.socios?.length, 2);
  assert.throws(() => executar(['pessoa', '--socios']), /--socios só vale para empresa/);
  assert.throws(() => executar(['empresa', '--porte', 'grande']), /--porte aceita/);
  assert.throws(() => executar(['pessoa', '--porte', 'ME']), /--porte só vale para empresa/);
  assert.throws(() => executar(['empresa', '--pais', 'PT']), /só existe no Brasil/);
  assert.deepEqual(JSON.parse(json('empresa', { seed: 42 })), empresa({ seed: 42 }));
});
