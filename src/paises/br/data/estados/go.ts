import type { DadosEstado } from '../tipos.ts';

export const go: DadosEstado = {
  uf: 'GO',
  nome: 'Goiás',
  ddds: [62, 64],
  cep: [73700, 76799],
  cidades: [
    {
      nome: 'Goiânia',
      cep: [74000, 74894],
    },
    {
      nome: 'Anápolis',
      cep: [75000, 75199],
    },
    {
      nome: 'Aparecida de Goiânia',
      cep: [74900, 74999],
    },
    {
      nome: 'Rio Verde',
      cep: [75900, 75929],
    },
    {
      nome: 'Catalão',
      cep: [75700, 75729],
    },
  ],
};
