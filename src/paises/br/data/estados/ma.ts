import type { DadosEstado } from '../tipos.ts';

export const ma: DadosEstado = {
  uf: 'MA',
  nome: 'Maranhão',
  ddds: [98, 99],
  cep: [65000, 65999],
  cidades: [
    {
      nome: 'São Luís',
      cep: [65000, 65099],
    },
    {
      nome: 'Imperatriz',
      cep: [65900, 65919],
    },
    {
      nome: 'Caxias',
    },
    {
      nome: 'Timon',
    },
    {
      nome: 'Codó',
    },
  ],
};
