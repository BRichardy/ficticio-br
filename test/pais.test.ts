import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  celular, codigoPostal, cep, cpf, documento, email, endereco, gerador, json,
  listarPaises, nome, obterPais, pessoa, registrarPais, telefone, cnpjValido, cpfValido,
} from '../src/index.ts';
import type { Pais } from '../src/index.ts';
import { executar } from '../src/cli.ts';

test('o Brasil é o país padrão e a saída é a mesma com pais "BR"', () => {
  const base = { seed: 42, quantidade: 5, estado: 'BA' } as const;
  assert.deepEqual(pessoa(base), pessoa({ ...base, pais: 'BR' }));
  assert.deepEqual(endereco(base), endereco({ ...base, pais: 'br' }));
  assert.deepEqual(nome(base), nome({ ...base, pais: 'BR' }));
  assert.deepEqual(telefone(base), telefone({ ...base, pais: 'BR' }));
  assert.deepEqual(celular(base), celular({ ...base, pais: 'BR' }));
  assert.deepEqual(email(base), email({ ...base, pais: 'BR' }));
});

test('saída com seed igual à da versão 1', () => {
  // Valores gerados pela v1. Se mudarem, a compatibilidade quebrou.
  assert.equal(cpf({ seed: 42, estado: 'BA' }), '617.207.485-78');
  assert.equal(nome({ seed: 42 }), 'Leonardo Reis Lopes');
  assert.equal(pessoa({ seed: 42, estado: 'BA' }).cpf, '845.168.775-03');
});

test('codigoPostal e documento do Brasil equivalem a cep, cpf e cnpj', () => {
  assert.equal(codigoPostal({ seed: 1, estado: 'SP' }), cep({ seed: 1, estado: 'SP' }));
  assert.equal(documento({ seed: 1, estado: 'SP' }), cpf({ seed: 1, estado: 'SP' }));
  const cnpjs = documento({ tipo: 'cnpj', quantidade: 20, seed: 2 });
  assert.ok(cnpjs.every(cnpjValido));
  assert.ok(documento({ tipo: 'CPF', quantidade: 20, seed: 2 }).every(cpfValido));
});

test('documento desconhecido lista os disponíveis', () => {
  assert.throws(() => documento({ tipo: 'rg' }), /não tem o documento "rg".*cpf, cnpj/);
});

test('país não suportado dá erro claro com a lista de países', () => {
  const erro = /país "XX" ainda não é suportado\. Países disponíveis: BR \(Brasil\)/;
  assert.throws(() => nome({ pais: 'XX' }), erro);
  assert.throws(() => telefone({ pais: 'XX' }), erro);
  assert.throws(() => celular({ pais: 'XX' }), erro);
  assert.throws(() => codigoPostal({ pais: 'XX' }), erro);
  assert.throws(() => endereco({ pais: 'XX' }), erro);
  assert.throws(() => documento({ pais: 'XX' }), erro);
  assert.throws(() => email({ pais: 'XX' }), erro);
  assert.throws(() => pessoa({ pais: 'XX', quantidade: 2 }), erro);
  assert.throws(() => gerador({ seed: 1 }).nome({ pais: 'XX' }), erro);
  assert.throws(() => json('pessoa', { pais: 'XX' }), erro);
  assert.throws(() => obterPais('XX'), /CONTRIBUTING/);
});

test('listarPaises mostra o Brasil', () => {
  assert.deepEqual(listarPaises().find((p) => p.codigo === 'BR'), { codigo: 'BR', nome: 'Brasil' });
});

test('CLI aceita --pais e recusa país desconhecido', () => {
  assert.equal(executar(['nome', '--pais', 'br', '-s', '1']), executar(['nome', '-s', '1']));
  assert.throws(() => executar(['nome', '--pais', 'XX']), /ainda não é suportado/);
  assert.match(executar(['--ajuda']), /BR \(Brasil\)/);
});

test('registrarPais recusa módulos mal formados', () => {
  const brasil = obterPais('BR');
  assert.throws(() => registrarPais({ ...brasil, codigo: 'br' }), /2 letras maiúsculas/);
  assert.throws(() => registrarPais({ ...brasil }), /já está registrado/);
  assert.throws(() => registrarPais({ ...brasil, codigo: 'QQ', documentoDaPessoa: 'nada' }), /documentoDaPessoa/);
});

// Um país de mentira só para provar que o ponto de extensão funciona.
// ZZ é um código que a ISO reserva para uso livre. Estes dados não vão para o pacote.
const paisDeTeste: Pais = {
  codigo: 'ZZ',
  nome: 'País de teste',
  gerarNome: (rng, o) => (o.completo === false ? 'Zed' : `Zed ${rng.sortear(['Um', 'Dois'])}`),
  gerarTelefone: (rng, o) => `+99 ${o.tipo ?? 'celular'} ${rng.inteiro(100, 999)}`,
  gerarCodigoPostal: (rng) => `ZZ-${rng.inteiro(1000, 9999)}`,
  gerarEndereco: (rng, o) => ({
    logradouro: 'Rua Teste',
    numero: String(rng.inteiro(1, 9)),
    bairro: 'Centro',
    cidade: 'Zedópolis',
    estado: o.estado ?? 'ZZ',
    cep: `ZZ-${rng.inteiro(1000, 9999)}`,
  }),
  documentos: { id: (rng) => `ID${rng.inteiro(100, 999)}` },
  documentoDaPessoa: 'id',
};

test('um país registrado funciona em todos os geradores com pais', () => {
  registrarPais(paisDeTeste);
  assert.ok(listarPaises().some((p) => p.codigo === 'ZZ'));

  assert.match(nome({ pais: 'zz', seed: 1 }), /^Zed (Um|Dois)$/);
  assert.match(telefone({ pais: 'ZZ', tipo: 'fixo', seed: 1 }), /^\+99 fixo \d{3}$/);
  assert.match(codigoPostal({ pais: 'ZZ', seed: 1 }), /^ZZ-\d{4}$/);
  assert.equal(endereco({ pais: 'ZZ', seed: 1 }).cidade, 'Zedópolis');
  assert.match(documento({ pais: 'ZZ', seed: 1 }), /^ID\d{3}$/);
  assert.match(email({ pais: 'ZZ', nome: 'Zed Um', seed: 1 }), /^zed.*um.*@example\./);

  const p = pessoa({ pais: 'ZZ', seed: 5 }) as unknown as Record<string, unknown>;
  assert.match(String(p.id), /^ID\d{3}$/);
  assert.equal('cpf' in p, false);
  assert.deepEqual(Object.keys(p), ['nome', 'sexo', 'nascimento', 'id', 'email', 'telefone', 'endereco']);
  assert.deepEqual(pessoa({ pais: 'ZZ', seed: 5, quantidade: 3 }), pessoa({ pais: 'ZZ', seed: 5, quantidade: 3 }));

  // O Brasil continua igual e o erro agora lista os países disponíveis.
  assert.equal(nome({ seed: 42 }), 'Leonardo Reis Lopes');
  assert.throws(
    () => nome({ pais: 'XX' }),
    /BR \(Brasil\), PT \(Portugal\), MX \(México\), ZZ \(País de teste\)/,
  );
  assert.throws(() => documento({ pais: 'ZZ', tipo: 'cpf' }), /não tem o documento "cpf".*id/);
});
