import type { DadosEstado } from '../tipos.ts';

export const rs: DadosEstado = {
  uf: 'RS',
  nome: 'Rio Grande do Sul',
  ddds: [51, 53, 54, 55],
  cep: [90000, 99999],
  cidades: [
    {
      nome: 'Porto Alegre',
      cep: [90000, 91999],
    },
    {
      nome: 'Caxias do Sul',
      cep: [95000, 95129],
    },
    {
      nome: 'Pelotas',
      cep: [96000, 96099],
    },
    {
      nome: 'Canoas',
      cep: [92000, 92499],
    },
    {
      nome: 'Santa Maria',
      cep: [97000, 97119],
    },
    {
      nome: 'Gramado',
    },
  ],
};
