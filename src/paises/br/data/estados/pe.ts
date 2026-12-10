import type { DadosEstado } from '../tipos.ts';

export const pe: DadosEstado = {
  uf: 'PE',
  nome: 'Pernambuco',
  ddds: [81, 87],
  cep: [50000, 56999],
  cidades: [
    {
      nome: 'Recife',
      cep: [50000, 52999],
    },
    {
      nome: 'Olinda',
      cep: [53000, 53399],
    },
    {
      nome: 'Jaboatão dos Guararapes',
      cep: [54000, 54499],
    },
    {
      nome: 'Caruaru',
    },
    {
      nome: 'Petrolina',
      cep: [56300, 56339],
    },
  ],
};
