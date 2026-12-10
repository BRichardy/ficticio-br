import type { DadosEstado } from '../tipos.ts';

export const pi: DadosEstado = {
  uf: 'PI',
  nome: 'Piauí',
  ddds: [86, 89],
  cep: [64000, 64999],
  cidades: [
    {
      nome: 'Teresina',
      cep: [64000, 64099],
    },
    {
      nome: 'Parnaíba',
    },
    {
      nome: 'Picos',
    },
    {
      nome: 'Floriano',
    },
  ],
};
