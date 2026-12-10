import type { DadosEstado } from '../tipos.ts';

export const rj: DadosEstado = {
  uf: 'RJ',
  nome: 'Rio de Janeiro',
  ddds: [21, 22, 24],
  cep: [20000, 28999],
  cidades: [
    {
      nome: 'Rio de Janeiro',
      cep: [20000, 23799],
      bairros: [
        'Copacabana',
        'Ipanema',
        'Tijuca',
        'Botafogo',
        'Flamengo',
        'Méier',
        'Lapa',
        'Centro',
        'Barra da Tijuca',
        'Leblon',
        'Santa Teresa',
        'Madureira',
      ],
    },
    {
      nome: 'Niterói',
      cep: [24000, 24399],
    },
    {
      nome: 'Petrópolis',
      cep: [25600, 25780],
    },
    {
      nome: 'Duque de Caxias',
      cep: [25000, 25279],
    },
    {
      nome: 'Nova Iguaçu',
      cep: [26000, 26299],
    },
    {
      nome: 'Campos dos Goytacazes',
    },
  ],
};
