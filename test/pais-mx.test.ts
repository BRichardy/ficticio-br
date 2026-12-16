import assert from 'node:assert/strict';
import { test } from 'node:test';
import { executar } from '../src/cli.ts';
import {
  celular,
  codigoPostal,
  curpValido,
  DADOS_ESTADOS_MX,
  documento,
  endereco,
  ESTADOS_MX,
  gerador,
  json,
  listarPaises,
  nome,
  pessoa,
  rfcValido,
  sql,
  telefone,
} from '../src/index.ts';
import { COLONIAS_GENERICAS, LOGRADOUROS, TIPOS_COMPLEMENTO } from '../src/paises/mx/data/logradouros.ts';
import { APELIDOS, NOMES_FEMININOS, NOMES_MASCULINOS } from '../src/paises/mx/data/nomes.ts';
import { digitoVerificadorCurp } from '../src/paises/mx/geradores/curp.ts';
import { digitoVerificadorRfc } from '../src/paises/mx/geradores/rfc.ts';

const REGEX_CURP =
  /^[A-ZÑ][AEIOUX][A-ZÑ]{2}\d{6}[HM][A-Z]{2}[BCDFGHJKLMNÑPQRSTVWXYZ]{3}[0-9A-Z]\d$/;

function letrasMaiusculas(palavra: string): string {
  return palavra
    .toUpperCase()
    .replace(/Ñ/g, '\u0001')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0001/g, 'Ñ');
}

function primeiraVocal(palavra: string): string {
  const texto = letrasMaiusculas(palavra);
  for (let i = 1; i < texto.length; i++) {
    if ('AEIOU'.includes(texto[i] as string)) return texto[i] as string;
  }
  return 'X';
}

function primeiraConsoante(palavra: string): string {
  const texto = letrasMaiusculas(palavra);
  for (let i = 1; i < texto.length; i++) {
    if ('BCDFGHJKLMNÑPQRSTVWXYZ'.includes(texto[i] as string)) return texto[i] as string;
  }
  return 'X';
}

test('México aparece na lista de países', () => {
  assert.deepEqual(listarPaises().find((p) => p.codigo === 'MX'), { codigo: 'MX', nome: 'México' });
});

test('CURP segue o módulo 10 com dicionário próprio e aceita exemplos válidos', () => {
  assert.equal(digitoVerificadorCurp('BADD110313HCMLNS0'), 6);
  assert.equal(digitoVerificadorCurp('GARC800101HDFRRN0'), 4);
  assert.equal(curpValido('BADD110313HCMLNS06'), true);
  assert.equal(curpValido('GARC800101HDFRRN04'), true);

  const valida = 'BADD110313HCMLNS06';
  assert.equal(curpValido(valida.slice(0, 17) + '7'), false);
  assert.equal(curpValido(valida.slice(0, 6) + '13' + valida.slice(8)), false);
  assert.equal(curpValido(valida.slice(0, 11) + 'XX' + valida.slice(13)), false);
  assert.equal(curpValido(valida.slice(0, 17)), false);
  assert.equal(curpValido('GARC800101HDFRRN09'), false);
});

test('CURP gerada tem 18 caracteres, formato e dígito válidos', () => {
  for (const curp of documento({ pais: 'MX', quantidade: 300, seed: 'curp' })) {
    assert.match(curp, REGEX_CURP);
    assert.equal(curp.length, 18);
    assert.ok(curpValido(curp), curp);
  }
});

test('CURP usa nome, nascimento, sexo e estado informados', () => {
  const jose = documento({
    pais: 'MX',
    nome: 'José Hernández García',
    nascimento: '1990-05-17',
    sexo: 'm',
    estado: 'JAL',
    seed: 1,
  });
  assert.equal(jose.slice(0, 16), 'HEGJ900517HJCRRS');
  assert.match(jose[16] as string, /^\d$/);
  assert.ok(curpValido(jose), jose);

  const joseLuis = documento({
    pais: 'MX',
    nome: 'José Luis Hernández García',
    nascimento: '1990-05-17',
    sexo: 'm',
    estado: 'JAL',
    seed: 1,
  });
  assert.equal(joseLuis.slice(0, 16), 'HEGL900517HJCRRS');
  assert.ok(curpValido(joseLuis), joseLuis);

  const maria = documento({
    pais: 'MX',
    nome: 'María López Pérez',
    nascimento: '2001-12-03',
    sexo: 'f',
    estado: 'CDMX',
    seed: 2,
  });
  assert.equal(maria.slice(0, 16), 'LOPM011203MDFPRR');
  assert.match(maria[16] as string, /^[A-Z]$/);
  assert.ok(curpValido(maria), maria);
});

test('cada estado usa a chave RENAPO na CURP', () => {
  assert.equal(ESTADOS_MX.length, 32);
  assert.equal(new Set(ESTADOS_MX).size, 32);
  for (const uf of ESTADOS_MX) {
    const dados = DADOS_ESTADOS_MX[uf];
    const curp = documento({ pais: 'MX', estado: uf, seed: uf });
    assert.equal(curp.slice(11, 13), dados.claveCurp, uf);
    assert.ok(curpValido(curp), `${uf} ${curp}`);
  }
});

test('RFC de pessoa física tem 13 caracteres e o de pessoa moral tem 12', () => {
  assert.equal(digitoVerificadorRfc('GODE561231GR'), '8');
  assert.equal(digitoVerificadorRfc('ABC010101AB'), '9');
  assert.equal(rfcValido('GODE561231GR8'), true);
  assert.equal(rfcValido('GODE561231GR9'), false);
  assert.equal(rfcValido('ABC010101AB9'), true);
  assert.equal(rfcValido('ABC010101AB1'), false);
  assert.equal(rfcValido('GODE561231GR'), false);

  for (const rfc of documento({ pais: 'MX', tipo: 'rfc', quantidade: 300, seed: 'rfc' })) {
    assert.match(rfc, /^[A-ZÑ][AEIOUX][A-ZÑ]{2}\d{6}[A-Z][0-9][0-9A]$/);
    assert.equal(rfc.length, 13);
    assert.ok(rfcValido(rfc), rfc);
  }
  for (const rfc of documento({ pais: 'MX', tipo: 'rfcMoral', quantidade: 300, seed: 'rfc-moral' })) {
    assert.match(rfc, /^[A-Z]{3}\d{6}[A-Z][0-9][0-9A]$/);
    assert.equal(rfc.length, 12);
    assert.ok(rfcValido(rfc), rfc);
  }

  const fisica = documento({
    pais: 'MX',
    tipo: 'rfc',
    nome: 'José Hernández García',
    nascimento: '1990-05-17',
    sexo: 'm',
    seed: 1,
  });
  assert.equal(fisica.slice(0, 10), 'HEGJ900517');
  assert.ok(rfcValido(fisica), fisica);

  const moral = documento({ pais: 'MX', tipo: 'rfc', moral: true, seed: 1 });
  assert.equal(moral.length, 12);
  assert.ok(rfcValido(moral), moral);
  assert.equal(documento({ pais: 'MX', tipo: 'rfcMoral', seed: 1 }), moral);
});

test('código postal tem 5 dígitos e fica na faixa do estado', () => {
  for (const cp of codigoPostal({ pais: 'MX', quantidade: 200, seed: 1 })) {
    assert.match(cp, /^\d{5}$/);
  }
  assert.match(codigoPostal({ pais: 'MX', formatado: false, seed: 3 }), /^\d{5}$/);
  for (const uf of ESTADOS_MX) {
    const [inicio, fim] = DADOS_ESTADOS_MX[uf].cep;
    for (const cp of codigoPostal({ pais: 'MX', estado: uf, quantidade: 40, seed: uf })) {
      const valor = Number(cp);
      assert.ok(valor >= inicio && valor <= fim, `${uf} ${cp}`);
    }
  }
});

test('telefone e celular têm 10 dígitos e LADA real do estado', () => {
  for (const t of telefone({ pais: 'MX', quantidade: 200, seed: 1 })) {
    assert.match(t, /^\(\d{2,3}\) \d{3,4}-\d{4}$/);
    assert.equal(t.replace(/\D/g, '').length, 10);
  }
  for (const t of celular({ pais: 'MX', quantidade: 100, seed: 3 })) {
    assert.equal(t.replace(/\D/g, '').length, 10);
  }
  assert.match(telefone({ pais: 'MX', formatado: false, seed: 2 }), /^\d{10}$/);

  for (const uf of ESTADOS_MX) {
    const ladas = new Set(DADOS_ESTADOS_MX[uf].cidades.map((c) => c.lada));
    for (const t of telefone({ pais: 'MX', estado: uf, quantidade: 30, formatado: false, seed: uf })) {
      assert.equal(t.length, 10);
      const lada2 = Number(t.slice(0, 2));
      const lada3 = Number(t.slice(0, 3));
      assert.ok(ladas.has(lada2) || ladas.has(lada3), `${uf} ${t}`);
    }
  }
});

test('entidades têm cidades, faixas de CEP e LADAs coerentes', () => {
  for (const uf of ESTADOS_MX) {
    const dados = DADOS_ESTADOS_MX[uf];
    assert.equal(dados.abreviatura, uf);
    assert.ok(dados.nome.length > 2, uf);
    assert.match(dados.claveCurp, /^[A-Z]{2}$/);
    assert.ok(dados.cep[0] < dados.cep[1], uf);
    assert.ok(dados.cidades.length >= 1, uf);
    const nomes = dados.cidades.map((c) => c.nome);
    assert.equal(new Set(nomes).size, nomes.length, `cidade repetida em ${uf}`);
    for (const cidade of dados.cidades) {
      assert.ok(cidade.cep[0] >= dados.cep[0] && cidade.cep[1] <= dados.cep[1], `${cidade.nome} fora de ${uf}`);
      assert.ok(cidade.lada >= 2 && cidade.lada <= 999, cidade.nome);
    }
  }
});

test('endereço combina estado, cidade, colônia e código postal', () => {
  for (const uf of ESTADOS_MX) {
    const dados = DADOS_ESTADOS_MX[uf];
    for (const e of endereco({ pais: 'MX', estado: uf, quantidade: 20, seed: `mx-${uf}` })) {
      assert.equal(e.estado, uf);
      const cidade = dados.cidades.find((c) => c.nome === e.cidade);
      assert.ok(cidade, `${e.cidade} fora de ${uf}`);
      const cp = Number(e.cep);
      assert.ok(cp >= cidade.cep[0] && cp <= cidade.cep[1], `${e.cep} fora de ${e.cidade}`);
      if (cidade.bairros) assert.ok(cidade.bairros.includes(e.bairro));
      else assert.ok(COLONIAS_GENERICAS.includes(e.bairro));
      assert.ok(e.logradouro.length > 3 && e.bairro.length > 0);
    }
  }
  assert.equal(endereco({ pais: 'MX', estado: 'jal', cidade: 'guadalajara', seed: 1 }).estado, 'JAL');
  assert.equal(endereco({ pais: 'MX', cidade: 'Guadalajara', seed: 1 }).estado, 'JAL');
  assert.throws(() => endereco({ pais: 'MX', estado: 'XX' }), /estado desconhecido/);
  assert.throws(
    () => endereco({ pais: 'MX', estado: 'JAL', cidade: 'Atlántida' }),
    /não existe nos dados de Jalisco/,
  );
});

test('nome mexicano tem nome próprio e dois apelidos', () => {
  assert.equal(nome({ pais: 'MX', seed: 3 }).split(' ').length, 3);
  assert.equal(nome({ pais: 'MX', completo: false, seed: 3 }).includes(' '), false);
  for (let i = 0; i < 20; i++) {
    assert.ok(NOMES_FEMININOS.includes(nome({ pais: 'MX', sexo: 'f', completo: false, seed: i })));
    assert.ok(NOMES_MASCULINOS.includes(nome({ pais: 'MX', sexo: 'm', completo: false, seed: i })));
  }
});

test('pessoa mexicana tem curp e tudo combina com nome, sexo, nascimento e estado', () => {
  const p = pessoa({ pais: 'MX', seed: 9, estado: 'JAL' }) as unknown as Record<string, unknown>;
  const curp = String(p.curp);
  assert.ok(curpValido(curp), curp);
  assert.equal('cpf' in p, false);
  assert.equal((p.endereco as { estado: string }).estado, 'JAL');
  assert.equal(curp.slice(11, 13), 'JC');
  assert.equal(curp.slice(4, 10), String(p.nascimento).replace(/-/g, '').slice(2));
  assert.equal(curp[10], p.sexo === 'm' ? 'H' : 'M');
  assert.match(String(p.telefone), /^\(\d{2,3}\) \d{3,4}-\d{4}$/);
  assert.match(String(p.email), /@example\.(com|org|net)$/);

  const partes = String(p.nome).split(' ');
  assert.equal(partes.length, 3);
  const [primeiro, paterno, materno] = partes as [string, string, string];
  assert.equal(curp[0], letrasMaiusculas(paterno)[0]);
  assert.equal(curp[1], primeiraVocal(paterno));
  assert.equal(curp[2], letrasMaiusculas(materno)[0]);
  assert.equal(curp[3], letrasMaiusculas(primeiro)[0]);
  assert.equal(curp[13], primeiraConsoante(paterno));
  assert.equal(curp[14], primeiraConsoante(materno));
  assert.equal(curp[15], primeiraConsoante(primeiro));

  const feminina = pessoa({ pais: 'MX', seed: 9, estado: 'JAL', sexo: 'f' }) as unknown as Record<string, unknown>;
  assert.equal(String(feminina.curp)[10], 'M');
  const masculina = pessoa({ pais: 'MX', seed: 9, estado: 'JAL', sexo: 'm' }) as unknown as Record<string, unknown>;
  assert.equal(String(masculina.curp)[10], 'H');

  assert.deepEqual(
    pessoa({ pais: 'MX', seed: 9, quantidade: 5 }),
    pessoa({ pais: 'MX', seed: 9, quantidade: 5 }),
  );
});

test('documento desconhecido lista os documentos do México', () => {
  assert.throws(
    () => documento({ pais: 'MX', tipo: 'rg' }),
    /não tem o documento "rg".*curp, rfc, rfcMoral/,
  );
});

test('JSON, SQL, gerador com seed e CLI funcionam com o México', () => {
  const lista = JSON.parse(json('pessoa', { pais: 'MX', quantidade: 3, seed: 42 })) as unknown[];
  assert.equal(lista.length, 3);
  assert.deepEqual(lista, pessoa({ pais: 'MX', quantidade: 3, seed: 42 }));

  const inserts = sql('pessoa', { pais: 'MX', quantidade: 3, seed: 42 });
  assert.ok(inserts.includes('"curp"'));
  assert.equal(inserts.trimEnd().split('\n').length, 3);

  const g = gerador({ seed: 5 });
  assert.ok(curpValido(g.documento({ pais: 'MX' })));
  assert.equal(g.nome({ pais: 'MX' }).split(' ').length, 3);

  assert.match(executar(['documento', '--pais', 'mx', '-s', '1']).trim(), REGEX_CURP);
  assert.match(executar(['--ajuda']), /MX \(México\)/);
  assert.match(executar(['telefone', '--pais', 'MX', '--sem-formato', '-s', '1']).trim(), /^\d{10}$/);
});

test('listas do México não têm repetição', () => {
  for (const lista of [
    NOMES_FEMININOS,
    NOMES_MASCULINOS,
    APELIDOS,
    LOGRADOUROS,
    COLONIAS_GENERICAS,
    TIPOS_COMPLEMENTO,
  ]) {
    assert.equal(new Set(lista).size, lista.length);
  }
});
