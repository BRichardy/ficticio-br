import type { DadosEstado } from '../tipos.ts';

export const pr: DadosEstado = {
  uf: 'PR',
  nome: 'Paraná',
  ddds: [41, 42, 43, 44, 45, 46],
  cep: [80000, 87999],
  cidades: [
    {
      nome: 'Curitiba',
      cep: [80000, 82999],
    },
    {
      nome: 'Londrina',
      cep: [86000, 86199],
    },
    {
      nome: 'Maringá',
      cep: [87000, 87119],
    },
    {
      nome: 'Ponta Grossa',
      cep: [84000, 84199],
    },
    {
      nome: 'Cascavel',
      cep: [85800, 85819],
    },
    {
      nome: 'Foz do Iguaçu',
    },
  ],
};
