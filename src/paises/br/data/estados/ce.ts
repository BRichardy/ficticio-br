import type { DadosEstado } from '../tipos.ts';

export const ce: DadosEstado = {
  uf: 'CE',
  nome: 'Ceará',
  ddds: [85, 88],
  cep: [60000, 63999],
  cidades: [
    {
      nome: 'Fortaleza',
      cep: [60000, 61599],
    },
    {
      nome: 'Caucaia',
      cep: [61600, 61699],
    },
    {
      nome: 'Juazeiro do Norte',
      cep: [63000, 63049],
    },
    {
      nome: 'Sobral',
      cep: [62000, 62119],
    },
    {
      nome: 'Maracanaú',
      cep: [61900, 61999],
    },
  ],
};
