import type { DadosEstado } from '../tipos.ts';

export const pb: DadosEstado = {
  uf: 'PB',
  nome: 'Paraíba',
  ddds: [83],
  cep: [58000, 58999],
  cidades: [
    {
      nome: 'João Pessoa',
      cep: [58000, 58099],
    },
    {
      nome: 'Campina Grande',
      cep: [58400, 58439],
    },
    {
      nome: 'Patos',
    },
    {
      nome: 'Santa Rita',
    },
    {
      nome: 'Bayeux',
    },
  ],
};
