import type { DadosEstado } from '../tipos.ts';

export const es: DadosEstado = {
  uf: 'ES',
  nome: 'Espírito Santo',
  ddds: [27, 28],
  cep: [29000, 29999],
  cidades: [
    {
      nome: 'Vitória',
      cep: [29000, 29099],
    },
    {
      nome: 'Vila Velha',
      cep: [29100, 29129],
    },
    {
      nome: 'Serra',
      cep: [29160, 29179],
    },
    {
      nome: 'Cariacica',
      cep: [29140, 29159],
    },
    {
      nome: 'Linhares',
    },
  ],
};
