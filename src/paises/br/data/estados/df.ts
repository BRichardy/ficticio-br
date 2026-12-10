import type { DadosEstado } from '../tipos.ts';

export const df: DadosEstado = {
  uf: 'DF',
  nome: 'Distrito Federal',
  ddds: [61],
  cep: [70000, 73699],
  cidades: [
    {
      nome: 'Brasília',
      cep: [70000, 70999],
    },
    {
      nome: 'Taguatinga',
    },
    {
      nome: 'Ceilândia',
    },
    {
      nome: 'Gama',
    },
    {
      nome: 'Sobradinho',
    },
  ],
};
