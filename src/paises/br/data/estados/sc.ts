import type { DadosEstado } from '../tipos.ts';

export const sc: DadosEstado = {
  uf: 'SC',
  nome: 'Santa Catarina',
  ddds: [47, 48, 49],
  cep: [88000, 89999],
  cidades: [
    {
      nome: 'Florianópolis',
      cep: [88000, 88139],
    },
    {
      nome: 'Joinville',
      cep: [89200, 89239],
    },
    {
      nome: 'Blumenau',
    },
    {
      nome: 'Chapecó',
      cep: [89800, 89819],
    },
    {
      nome: 'Balneário Camboriú',
      cep: [88330, 88349],
    },
  ],
};
