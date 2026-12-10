import type { DadosEstado } from '../tipos.ts';

export const to: DadosEstado = {
  uf: 'TO',
  nome: 'Tocantins',
  ddds: [63],
  cep: [77000, 77995],
  cidades: [
    {
      nome: 'Palmas',
      cep: [77000, 77270],
    },
    {
      nome: 'Araguaína',
    },
    {
      nome: 'Gurupi',
    },
    {
      nome: 'Porto Nacional',
    },
  ],
};
