import type { DadosEstado } from '../tipos.ts';

export const pa: DadosEstado = {
  uf: 'PA',
  nome: 'Pará',
  ddds: [91, 93, 94],
  cep: [66000, 68899],
  cidades: [
    {
      nome: 'Belém',
      cep: [66000, 66999],
    },
    {
      nome: 'Ananindeua',
      cep: [67000, 67199],
    },
    {
      nome: 'Santarém',
      cep: [68000, 68099],
    },
    {
      nome: 'Marabá',
      cep: [68500, 68509],
    },
    {
      nome: 'Castanhal',
    },
  ],
};
