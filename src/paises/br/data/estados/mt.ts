import type { DadosEstado } from '../tipos.ts';

export const mt: DadosEstado = {
  uf: 'MT',
  nome: 'Mato Grosso',
  ddds: [65, 66],
  cep: [78000, 78899],
  cidades: [
    {
      nome: 'Cuiabá',
      cep: [78000, 78169],
    },
    {
      nome: 'Várzea Grande',
    },
    {
      nome: 'Rondonópolis',
      cep: [78700, 78749],
    },
    {
      nome: 'Sinop',
      cep: [78550, 78559],
    },
    {
      nome: 'Tangará da Serra',
    },
  ],
};
