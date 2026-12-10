import type { DadosEstado } from '../tipos.ts';

export const rn: DadosEstado = {
  uf: 'RN',
  nome: 'Rio Grande do Norte',
  ddds: [84],
  cep: [59000, 59999],
  cidades: [
    {
      nome: 'Natal',
      cep: [59000, 59199],
    },
    {
      nome: 'Mossoró',
      cep: [59600, 59639],
    },
    {
      nome: 'Parnamirim',
      cep: [59140, 59159],
    },
    {
      nome: 'Caicó',
    },
  ],
};
